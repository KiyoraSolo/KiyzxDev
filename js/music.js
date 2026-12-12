import { CONFIG } from "./config.js";
import { $, esc, toast } from "./util.js";
import { ICON } from "./ui.js";

/* ───────── State ───────── */
const audio = new Audio();
audio.preload = "auto";            // PENTING: jangan set crossOrigin, stream CDN biasanya tanpa header CORS

let queue = [];                     // antrean yang sedang diputar
let lastList = [];                  // daftar yang sedang tampil
let idx = -1;
let mode = "none";                  // none | audio | yt
let loading = false;
let playToken = 0;                  // penanda request terbaru (buang hasil request lama)
let userPaused = false;             // true kalau user sendiri yang menjeda

const FETCH_TIMEOUT = 8000;
const AUDIO_TIMEOUT = 12000;

/* ───────── Parsing respons API ───────── */
const pick = (o, ks) => { for (const k of ks) if (o?.[k] != null && o[k] !== "") return o[k]; };

const artistOf = o => {
  const a = pick(o, ["artist", "artists", "author", "channel", "subtitle"]);
  if (Array.isArray(a)) return a.map(x => x?.name || x).filter(Boolean).join(", ");
  return typeof a === "object" ? (a?.name || "") : (a || "");
};

const coverOf = o => {
  let c = pick(o, ["thumbnail", "cover", "image", "thumbnails", "thumb"]);
  if (Array.isArray(c)) c = c[c.length - 1];
  return typeof c === "object" ? (c?.url || "") : (c || "");
};

function toTrack(o) {
  if (!o || typeof o !== "object") return null;
  const type = String(o.type || "").toLowerCase();
  if (["playlist", "artist", "album"].includes(type)) return null;
  let id = pick(o, ["videoId", "video_id"]);
  if (!id) {
    const raw = String(pick(o, ["id"]) ?? "");
    if (raw.length >= 6 && !raw.startsWith("VL") && !raw.startsWith("MPRE")) id = raw;
  }
  const title = pick(o, ["title", "name"]);
  if (!id || !title) return null;
  return { id: String(id), title: String(title), artist: artistOf(o), cover: coverOf(o) };
}

function collect(n, out = []) {
  if (Array.isArray(n)) n.forEach(x => collect(x, out));
  else if (n && typeof n === "object") {
    const t = toTrack(n);
    if (t) out.push(t);
    Object.values(n).forEach(v => { if (v && typeof v === "object") collect(v, out); });
  }
  return out;
}

const uniq = a => [...new Map(a.map(t => [t.id, t])).values()].slice(0, 40);

/** Cari URL audio di respons /stream. Gambar & halaman YouTube dibuang. */
const NOT_AUDIO = /\.(jpe?g|png|webp|gif|svg)(\?|$)|ytimg\.com|ggpht\.com|googleusercontent\.com|(youtube\.com|youtu\.be)\/(watch|shorts|embed)/i;
const KEY_ORDER = ["stream", "streamUrl", "audio", "audioUrl", "url", "src", "link", "download"];
function streamUrls(root) {
  const found = [];
  (function walk(n, key) {
    if (typeof n === "string") {
      if (/^https?:\/\//i.test(n) && !NOT_AUDIO.test(n)) found.push({ url: n, key });
    } else if (Array.isArray(n)) n.forEach(x => walk(x, key));
    else if (n && typeof n === "object") for (const [k, v] of Object.entries(n)) walk(v, k);
  })(root, "");
  const rank = f => { const i = KEY_ORDER.indexOf(f.key); return i < 0 ? 99 : i; };
  const rankAudio = f => (/googlevideo|mime=audio|\.(mp3|m4a|webm|opus|aac)(\?|$)/i.test(f.url) ? 0 : 1);
  return [...new Set(found.sort((a, b) => rankAudio(a) - rankAudio(b) || rank(a) - rank(b)).map(f => f.url))];
}

const longestString = (n, best = "") => {
  if (typeof n === "string") return n.length > best.length ? n : best;
  if (n && typeof n === "object") for (const v of Object.values(n)) best = longestString(v, best);
  return best;
};

/* ───────── Network ───────── */
let proxyFirst = false;

async function fetchApi(url) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), FETCH_TIMEOUT);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    const ct = r.headers.get("content-type") || "";
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    if (/^(audio|video)\/|octet-stream/i.test(ct)) { ctl.abort(); return { __audioUrl: url }; }
    const text = await r.text();
    try { return JSON.parse(text); } catch { throw new Error("Respons bukan JSON"); }
  } catch (e) {
    throw e.name === "AbortError" ? new Error("Server tidak merespons") : e;
  } finally { clearTimeout(timer); }
}

async function musicGet(path) {
  const p = path.startsWith("/") ? path : "/" + path;
  const direct = CONFIG.music.base + p;
  const proxy = CONFIG.music.proxy ? CONFIG.music.proxy + p : null;
  const order = proxyFirst && proxy ? [proxy, direct] : [direct, proxy].filter(Boolean);
  let firstErr;
  for (const url of order) {
    try {
      const j = await fetchApi(url);
      proxyFirst = url === proxy;
      return j;
    } catch (e) { firstErr ||= e; }
  }
  throw firstErr;
}

/* ───────── YouTube (cadangan) ───────── */
let yt = null, ytApi = null, ytState = -1;

function loadYtApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytApi) return ytApi;
  ytApi = new Promise((resolve, reject) => {
    const timer = setTimeout(() => { ytApi = null; reject(new Error("yt timeout")); }, 10000);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { clearTimeout(timer); prev?.(); resolve(window.YT); };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = () => { clearTimeout(timer); ytApi = null; reject(new Error("yt blocked")); };
    document.head.appendChild(s);
  });
  return ytApi;
}

async function playYt(id, token) {
  const YT = await loadYtApi();
  if (token !== playToken) return;
  $("#ytHost").hidden = false;
  applyBox();
  if (yt) { yt.loadVideoById(id); return; }
  await new Promise(resolve => {
    yt = new YT.Player("ytFrame", {
      width: "100%", height: "100%", videoId: id,
      playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
      events: {
        onReady: resolve,
        onStateChange: e => {
          ytState = e.data;
          if (mode !== "yt") return;
          if (ytState === 0) next(true);
          else if (ytState === 2 && document.hidden && !userPaused) yt.playVideo(); // dijeda sistem di background -> lanjut
          refresh();
        },
        onError: () => { if (mode !== "yt") return; toast("Video ini tidak bisa diputar"); next(true); }
      }
    });
  });
}

/* ───────── Pemutaran ───────── */
const isPlaying = () => mode === "audio" ? !audio.paused : mode === "yt" ? ytState === 1 : false;

function stopAll() {
  try { audio.pause(); audio.removeAttribute("src"); audio.load(); } catch {}
  try { yt?.stopVideo?.(); } catch {}
  const host = $("#ytHost"); if (host) host.hidden = true;
  mode = "none"; ytState = -1;
}

/** Putar URL lewat <audio>; resolve saat benar-benar jalan, reject kalau error / kelamaan. */
function startAudio(url) {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timer);
      audio.removeEventListener("playing", onOk);
      audio.removeEventListener("error", onBad);
    };
    const onOk = () => { cleanup(); resolve("ok"); };
    const onBad = () => { cleanup(); reject(new Error("audio error")); };
    const timer = setTimeout(() => { cleanup(); reject(new Error("audio timeout")); }, AUDIO_TIMEOUT);
    audio.addEventListener("playing", onOk);
    audio.addEventListener("error", onBad);
    audio.src = url;
    audio.play().catch(e => {
      // Browser menahan autoplay: lagu sudah siap, tinggal tekan play.
      if (e.name === "NotAllowedError") { cleanup(); resolve("blocked"); }
      else if (e.name !== "AbortError") onBad();
    });
  });
}

async function play(i) {
  const t = queue[i];
  if (!t) return;
  const token = ++playToken;
  idx = i;
  loading = true;
  userPaused = false;
  let why = "";
  stopAll();
  refresh();

  // 1) Stream audio dari API
  let urls = [];
  try {
    const path = `/stream?${CONFIG.music.idParam}=${encodeURIComponent(t.id)}`;
    const j = await musicGet(path);
    if (j?.__audioUrl) urls = [j.__audioUrl];
    else if (j && j.status !== false) urls = streamUrls(j);
    if (!urls.length) why = "API tidak memberi URL audio";
  } catch (e) { why = e.message; }
  if (token !== playToken) return;

  for (const url of urls.slice(0, 3)) {
    try {
      const r = await startAudio(url);
      if (token !== playToken) return;
      mode = "audio"; loading = false;
      if (r === "blocked") toast("Tekan play untuk mulai");
      return refresh();
    } catch (e) {
      why = e.message;
      if (token !== playToken) return;
      try { audio.pause(); audio.removeAttribute("src"); audio.load(); } catch {}
    }
  }

  // 2) Cadangan: YouTube
  try {
    mode = "yt";
    await playYt(t.id, token);
    if (token !== playToken) return;
    loading = false;
    console.warn("[music] stream gagal:", why);
    toast(`Via YouTube (${why || "stream gagal"})`);
  } catch {
    if (token !== playToken) return;
    stopAll(); loading = false;
    toast("Lagu ini tidak bisa diputar");
  }
  refresh();
}

function next(auto = false) {
  if (idx < queue.length - 1) play(idx + 1);
  else if (!auto) toast("Ini lagu terakhir");
}
const prev = () => { if (idx > 0) play(idx - 1); else if (idx === 0) play(0); };

function toggle() {
  if (loading) return;
  if (mode === "audio") {
    userPaused = !audio.paused;
    if (audio.paused) audio.play().catch(() => {}); else audio.pause();
  } else if (mode === "yt") {
    userPaused = ytState === 1;
    if (userPaused) yt.pauseVideo(); else yt.playVideo();
  } else if (queue.length) play(Math.max(idx, 0));
}

audio.addEventListener("play", () => refresh());
audio.addEventListener("pause", () => {
  if (mode === "audio" && document.hidden && !userPaused && !audio.ended) audio.play().catch(() => {});
  refresh();
});
audio.addEventListener("ended", () => next(true));

/* ───────── Tampilan ───────── */
const statusText = () => loading ? "Memuat lagu…" : mode === "yt" ? "Via YouTube" : isPlaying() ? "Sedang diputar" : "Dijeda";

function renderNow() {
  const box = $("#mNow"); if (!box) return;
  const t = queue[idx];
  if (!t) { box.innerHTML = `<div class="muted">Pilih lagu dari daftar atau cari.</div>`; return; }
  box.innerHTML = `
    <div class="m-now-top">
      ${t.cover ? `<img src="${esc(t.cover)}" alt="" class="m-cover">` : `<div class="m-cover ph">${ICON.music}</div>`}
      <div class="m-meta">
        <div class="m-title">${esc(t.title)}</div>
        <div class="muted small">${esc(t.artist || "Unknown")}</div>
        <div class="small m-status${loading ? " busy" : ""}">${statusText()}</div>
      </div>
    </div>
    <div class="m-ctrls">
      <button type="button" class="btn sm" data-act="prev" aria-label="Sebelumnya">${ICON.prev}</button>
      <button type="button" class="btn" data-act="toggle" aria-label="Putar / jeda">${isPlaying() ? ICON.pause : ICON.play}</button>
      <button type="button" class="btn sm" data-act="next" aria-label="Berikutnya">${ICON.next}</button>
    </div>`;
}

function renderMini() {
  const el = $("#mini"); if (!el) return;
  const t = queue[idx];
  if (!t) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = `
    ${t.cover ? `<img src="${esc(t.cover)}" alt="">` : ""}
    <a class="mt" href="#music"><b>${esc(t.title)}</b><small>${loading ? "Memuat…" : esc(t.artist || "")}</small></a>
    <button type="button" class="btn sm" data-act="toggle" aria-label="Putar / jeda">${isPlaying() ? ICON.pause : ICON.play}</button>`;
}

function markRows() {
  document.querySelectorAll(".m-row").forEach(r =>
    r.classList.toggle("on", queue === lastList && +r.dataset.i === idx));
}

function mediaSession() {
  if (!("mediaSession" in navigator)) return;
  const t = queue[idx];
  if (!t) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: t.title, artist: t.artist || "",
      artwork: t.cover ? [{ src: t.cover, sizes: "512x512" }] : []
    });
    navigator.mediaSession.playbackState = isPlaying() ? "playing" : "paused";
  } catch {}
}
if ("mediaSession" in navigator) {
  const set = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch {} };
  set("play", () => { if (!isPlaying()) toggle(); });
  set("pause", () => { if (isPlaying()) toggle(); });
  set("previoustrack", () => prev());
  set("nexttrack", () => next());
}

function refresh() { renderNow(); renderMini(); markRows(); mediaSession(); }

function paintList(list) {
  lastList = list;
  const el = $("#mList"); if (!el) return;
  if (!list.length) {
    el.innerHTML = `<div class="card glass muted">Tidak ada lagu. Coba cari judul/artis.</div>`;
    return;
  }
  el.innerHTML = list.map((t, i) => `
    <div class="m-row" data-i="${i}">
      ${t.cover ? `<img src="${esc(t.cover)}" alt="" class="m-thumb" loading="lazy">` : `<div class="m-thumb ph">${ICON.music}</div>`}
      <div class="m-info">
        <div class="m-title">${esc(t.title)}</div>
        <div class="muted small">${esc(t.artist || "")}</div>
      </div>
      <button type="button" class="btn sm" data-l="${i}" title="Lirik" aria-label="Lirik">♪</button>
    </div>`).join("");
  markRows();
}

async function load(path) {
  const el = $("#mList");
  if (el) el.innerHTML = `<div class="card glass muted">Memuat…</div>`;
  const tryPath = async p => { try { return uniq(collect(await musicGet(p))); } catch { return []; } };
  try {
    let tracks = uniq(collect(await musicGet(path)));
    if (!tracks.length && path.includes("home")) {
      for (const q of ["pop indonesia", "tulus"]) {
        tracks = await tryPath(`/search?${CONFIG.music.searchParam}=${encodeURIComponent(q)}`);
        if (tracks.length) break;
      }
    }
    paintList(tracks);
  } catch (e) {
    if (el) el.innerHTML = `<div class="card glass muted">Gagal memuat: ${esc(e.message)}. Coba cari lagu.</div>`;
  }
}

async function lyrics(i) {
  const box = $("#mLyrics");
  const t = lastList[i];
  if (!box || !t) return;
  box.innerHTML = `<div class="muted">Memuat lirik…</div>`;
  try {
    const j = await musicGet(`/lyrics?${CONFIG.music.idParam}=${encodeURIComponent(t.id)}`);
    const text = j.lyrics ?? j.data?.lyrics ?? j.result?.lyrics ?? longestString(j);
    box.innerHTML = `<h3>${esc(t.title)}</h3><pre class="lyrics">${esc(text)}</pre>`;
  } catch {
    box.textContent = "Lirik tidak tersedia.";
  }
}

/* ───────── Halaman Music ───────── */
export const renderMusic = () => `
<section class="card glass">
  <h2>Music</h2>
  <form id="mForm" class="m-search">
    <input id="mQ" class="input grow" placeholder="Cari lagu atau artis" autocomplete="off">
    <button class="btn" type="submit">Cari</button>
  </form>
</section>
<section id="mNow" class="card glass m-now"></section>
<section id="mList" class="m-list"></section>
<section id="mLyrics" class="card glass muted"></section>`;

const act = { prev, next: () => next(), toggle };

export function initMusic() {
  $("#mForm").addEventListener("submit", e => {
    e.preventDefault();
    const q = $("#mQ").value.trim();
    if (q) load(`/search?${CONFIG.music.searchParam}=${encodeURIComponent(q)}`);
  });
  $("#mList").addEventListener("click", e => {
    const l = e.target.closest("[data-l]");
    if (l) return lyrics(+l.dataset.l);
    const r = e.target.closest("[data-i]");
    if (r) { queue = lastList; play(+r.dataset.i); }
  });
  $("#mList").addEventListener("error", e => { if (e.target.tagName === "IMG") e.target.style.visibility = "hidden"; }, true);
  $("#mNow").addEventListener("click", e => act[e.target.closest("[data-act]")?.dataset.act]?.());
  renderNow(); markRows();
  lastList.length ? paintList(lastList) : load(`/home?country=${CONFIG.music.country}`);
}

/* ───────── Jendela video mengambang: geser, ubah ukuran, kecilkan ───────── */
const MIN_W = 96, DEF_W = 240;
let box = { x: null, y: null, w: DEF_W, prevW: DEF_W };
try { Object.assign(box, JSON.parse(localStorage.getItem("ytbox") || "{}")); } catch {}

function applyBox() {
  const host = $("#ytHost"); if (!host) return;
  box.w = Math.round(Math.min(Math.max(box.w, MIN_W), Math.min(innerWidth - 8, 520)));
  const h = box.w * 9 / 16;
  if (box.x == null) box.x = innerWidth - box.w - 10;
  if (box.y == null) box.y = innerHeight - h - 160;
  box.x = Math.min(Math.max(box.x, 0), Math.max(0, innerWidth - box.w));
  box.y = Math.min(Math.max(box.y, 0), Math.max(0, innerHeight - h));
  host.style.width = box.w + "px";
  host.style.left = box.x + "px";
  host.style.top = box.y + "px";
  host.classList.toggle("tiny", box.w < 150);
}
const saveBox = () => { try { localStorage.setItem("ytbox", JSON.stringify(box)); } catch {} };

function dragger(el, onMove) {
  el.addEventListener("pointerdown", e => {
    if (e.target.closest("button")) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    const sx = e.clientX, sy = e.clientY, b0 = { ...box };
    const mv = ev => { onMove(b0, ev.clientX - sx, ev.clientY - sy); applyBox(); };
    const up = () => { el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); saveBox(); };
    el.addEventListener("pointermove", mv);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  });
}

/** Dipasang sekali di app.js: mini player + kotak video YouTube cadangan (tetap hidup antar halaman). */
export function mountPlayer(el) {
  el.className = "mini glass";
  el.hidden = true;
  el.addEventListener("click", e => act[e.target.closest("[data-act]")?.dataset.act]?.());

  const host = document.createElement("div");
  host.id = "ytHost"; host.className = "yt"; host.hidden = true;
  host.innerHTML = `
    <div id="ytFrame"></div>
    <div class="yt-bar" id="ytBar"><span class="yt-grip">⠿ geser</span>
      <button type="button" id="ytMin" aria-label="Kecilkan / besarkan">–</button>
      <button type="button" id="ytClose" aria-label="Tutup video">✕</button></div>
    <div class="yt-rs" id="ytRs" aria-label="Ubah ukuran"></div>`;
  document.body.append(host);

  dragger($("#ytBar"), (b0, dx, dy) => { box.x = b0.x + dx; box.y = b0.y + dy; });
  dragger($("#ytRs"), (b0, dx) => { box.w = b0.w + dx; });
  $("#ytMin").addEventListener("click", () => {
    if (box.w > MIN_W + 20) { box.prevW = box.w; box.w = MIN_W; } else box.w = box.prevW > MIN_W + 20 ? box.prevW : DEF_W;
    applyBox(); saveBox();
  });
  $("#ytClose").addEventListener("click", () => { playToken++; stopAll(); loading = false; refresh(); });
  addEventListener("resize", applyBox);
}
