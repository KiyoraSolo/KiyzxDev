import { CONFIG } from "./config.js";
import { $, toast, getJSON } from "./util.js";

const STEPS = ["Kirim link", "Tempel link", "Aktifkan"];

export const renderTools = () => `
<section class="card glass">
  <h2>Alight Motion Premium</h2>
  <p class="muted">Limit <b>${CONFIG.alight.limitPerIp}</b>x / IP / ${CONFIG.alight.limitHours} jam.</p>
  <ol class="am-stepper" id="amSteps">
    ${STEPS.map((t, i) => `<li data-s="${i + 1}"><b>${i + 1}</b><span>${t}</span></li>`).join("")}
  </ol>
</section>
<section class="card glass">
  <form id="amForm" class="grid-form">
    <label class="muted small" for="amEmail">Email akun Alight Creative</label>
    <input id="amEmail" class="input" type="email" required placeholder="email@contoh.com" autocomplete="email">
    <button type="submit" class="btn" id="amBtn">Kirim link verifikasi</button>
    <button type="button" class="btn sm ghost" id="amSkip" hidden>Email sudah masuk? Lanjut</button>
  </form>
  <form id="amForm2" class="grid-form" hidden>
    <label class="muted small" for="amLink">Link dari email (salin alamat link, jangan diklik)</label>
    <div class="row">
      <input id="amLink" class="input grow" type="url" required placeholder="https://…" autocomplete="off">
      <button type="button" class="btn sm" id="amPaste">Tempel</button>
    </div>
    <button type="submit" class="btn" id="amBtn2">Verifikasi &amp; aktifkan premium</button>
    <button type="button" class="btn sm ghost" id="amReset">Mulai ulang</button>
  </form>
  <div id="amStatus" class="am-status muted" role="status">Siap.</div>
  <details class="am-raw" id="amRaw" hidden><summary>Detail respons server</summary><pre id="amRawPre"></pre></details>
</section>`;

/* ── helper tampilan ── */
function setStatus(msg, ok) {
  const el = $("#amStatus"); if (!el) return;
  el.textContent = msg;
  el.className = "am-status " + (ok === true ? "ok" : ok === false ? "err" : "muted");
}
function setStep(n, failed = false) {
  document.querySelectorAll("#amSteps li").forEach(li => {
    const k = +li.dataset.s;
    li.className = k < n ? "done" : k === n ? (failed ? "fail" : "on") : "";
  });
}
const rawLog = [];
function log(label, status, data) {
  rawLog.push(`# ${label}${status ? ` (HTTP ${status})` : ""}\n${JSON.stringify(data, null, 2)}`);
  const box = $("#amRaw"); if (!box) return;
  box.hidden = false;
  $("#amRawPre").textContent = rawLog.slice(-4).join("\n\n");
}

/* ── panggilan API ── */
async function amCall(action, body) {
  try {
    const d = await getJSON(`${CONFIG.alight.proxy}/${action}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {})
    });
    log(action, 200, d);
    return d;
  } catch (e) {
    log(action, e.status, e.data ?? { message: e.message });
    throw e;
  }
}
const unwrap = r => (r?.data && typeof r.data === "object" ? r.data : r?.result && typeof r.result === "object" ? r.result : {});

// Nama field link dibuat banyak varian supaya cocok dengan API upstream (dokumennya tidak publik).
const LINK_KEYS = [
  "link", "url", "href", "magic_link", "magiclink", "magicLink", "magic_link_url", "magicLinkUrl",
  "verification_link", "verificationLink", "verification_url", "verificationUrl",
  "verify_link", "verifyLink", "verify_url", "verifyUrl", "verif_link", "verifLink",
  "link_verifikasi", "linkVerifikasi", "link_verif", "linkVerif", "verifikasi", "tautan",
  "email_link", "emailLink", "signin_link", "signInLink", "sign_in_link", "oob_link", "oobLink",
  "callback_url", "callbackUrl", "redirect_url", "redirectUrl", "verification"
];
function linkFields(link) {
  const f = Object.fromEntries(LINK_KEYS.map(k => [k, link]));
  try {
    const u = new URL(link);
    const inner = u.searchParams.get("link");              // firebase: .../__/auth/links?link=<url asli>
    if (inner) f.inner_link = inner;
    const t = u.searchParams.get("token") || u.searchParams.get("oobCode") || u.searchParams.get("code")
      || (inner && new URL(inner).searchParams.get("oobCode"));
    if (t) Object.assign(f, { token: t, oobCode: t, code: t });
  } catch {}
  return f;
}


const remember = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
const recall = k => { try { return localStorage.getItem(k) || ""; } catch { return ""; } };

export function initTools() {
  const f1 = $("#amForm"), f2 = $("#amForm2");
  if (!f1) return;
  let email = "", sent = {};

  $("#amEmail").value = recall("am_email");
  setStep(1);

  const toStep2 = msg => {
    f2.hidden = false; f1.hidden = true; setStep(2);
    if (msg) setStatus(msg, true);
    $("#amLink").focus();
  };
  const skip = $("#amSkip");
  skip.addEventListener("click", () => {
    skipped = true;
    toStep2("Lanjut: salin alamat link dari email, lalu tempel di bawah.");
  });
  let skipped = false;

  f1.addEventListener("submit", async e => {
    e.preventDefault();
    email = $("#amEmail").value.trim().toLowerCase();
    if (!email.includes("@")) return setStatus("Email tidak valid.", false);
    const btn = $("#amBtn"); btn.disabled = true; skipped = false;
    const t0 = Date.now();
    const tick = setInterval(() => {
      if (skipped) return;
      const s = Math.round((Date.now() - t0) / 1000);
      setStatus(`Mengirim link verifikasi… ${s} dtk`);
      if (s >= 4) skip.hidden = false;      // email biasanya sudah masuk duluan sebelum server membalas
    }, 500);
    try {
      setStatus("Mengirim link verifikasi…");
      const r = await amCall("send-magiclink", { email });
      sent = unwrap(r);
      remember("am_email", email);
      if (!skipped) toStep2("✓ " + (r?.message || "Link terkirim.") + " Buka email, salin alamat link-nya, lalu tempel di bawah.");
    } catch (err) {
      if (skipped) return;
      setStep(1, true);
      setStatus("✗ " + (err.message || "Gagal mengirim link") + " — kalau emailnya sudah masuk, tekan Lanjut.", false);
    } finally { clearInterval(tick); btn.disabled = false; }
  });

  $("#amPaste").addEventListener("click", async () => {
    try { $("#amLink").value = (await navigator.clipboard.readText()).trim(); }
    catch { toast("Izinkan akses clipboard, atau tempel manual"); }
  });

  $("#amReset").addEventListener("click", () => {
    f2.hidden = true; f1.hidden = false; skip.hidden = true; $("#amLink").value = ""; sent = {};
    setStep(1); setStatus("Siap.");
  });

  f2.addEventListener("submit", async e => {
    e.preventDefault();
    const link = $("#amLink").value.trim();
    if (!/^https?:\/\//i.test(link)) return setStatus("Link verifikasi tidak valid.", false);
    const btn = $("#amBtn2"); btn.disabled = true;
    let step = 2;
    try {
      setStatus("Verifikasi akun…");
      const v = await amCall("verify-account", { email, ...sent, ...linkFields(link) });
      step = 3; setStep(3);
      setStatus("Mengaktifkan premium…");
      const a = await amCall("apply-premium", { email, ...sent, ...unwrap(v), ...linkFields(link) });
      setStep(4);
      setStatus("✓ " + (a?.message || unwrap(a).message || "Premium berhasil diproses."), true);
      toast("Alight Motion: selesai");
    } catch (err) {
      setStep(step, true);
      setStatus("✗ " + (err.message || "Gagal"), false);
    } finally { btn.disabled = false; }
  });
}
