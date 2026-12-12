import { CONFIG } from "./config.js";
import { $ } from "./util.js";
import { ICON } from "./ui.js";
import { paint } from "./visitors.js";

const stat = (icon, label, id, sub = "") =>
  `<div class="stat">
    <div class="stat-h">${icon}<small>${label}</small></div>
    <b id="${id}">…</b>${sub ? `<span class="sub" id="${sub}"></span>` : ""}
  </div>`;

export const renderHome = () => `
<section class="banner">
  <div class="banner-fallback">Kiyzx</div>
  <video id="bannerVid" src="assets/banner.mp4" autoplay muted loop playsinline></video>
</section>
<section class="card glass hero">
  <div class="ava">
    <span class="ava-fb">K</span>
    <img id="poto" src="assets/poto.png" alt="">
  </div>
  <h1 class="hero-name">${CONFIG.owner.name}<span class="vf-wrap">${ICON.check}</span></h1>
  <p class="handle">${CONFIG.owner.handle}</p>
</section>
<section class="social">
  <a class="tt" href="https://www.tiktok.com/@mikuu_millk" target="_blank" rel="noopener">
    ${ICON.tiktok}
    <div><b>TikTok</b><span>@mikuu_millk</span></div>
  </a>
  <a class="wa" href="https://whatsapp.com/channel/0029Vb8KFvB5K3zXkMDEiv1M" target="_blank" rel="noopener">
    ${ICON.wa}
    <div><b>WhatsApp</b><span>Saluran Kiyzx</span></div>
  </a>
</section>
<section class="stats">
  ${stat(ICON.eye, "Pengunjung total", "vTotal")}
  ${stat(ICON.users, "Pengunjung online", "vOnline")}
  ${stat(ICON.battery, "Baterai HP", "sBat")}
  ${stat(ICON.globe, "IP · Negara", "sIp", "sIpSub")}
</section>
<section class="jump">
  <a class="card glass jump-item" href="#tools">${ICON.tools}<b>Tools</b></a>
  <a class="card glass jump-item" href="#music">${ICON.music}<b>Music</b></a>
</section>`;

const setText = (sel, v) => { const el = $(sel); if (el) el.textContent = v; };

export function initHome() {
  // Foto & banner: kalau file tidak ada, yang tampil adalah fallback di belakangnya.
  $("#poto")?.addEventListener("error", e => e.target.remove());
  $("#bannerVid")?.addEventListener("error", e => e.target.remove());

  paint();

  // Baterai
  if (navigator.getBattery) {
    navigator.getBattery().then(b => {
      const up = () => setText("#sBat", Math.round(b.level * 100) + "%" + (b.charging ? " ⚡" : ""));
      up();
      b.addEventListener("levelchange", up);
      b.addEventListener("chargingchange", up);
    }).catch(() => setText("#sBat", "-"));
  } else setText("#sBat", "Tidak tersedia");

  // IP & negara
  fetch("https://ipwho.is/", { signal: AbortSignal.timeout(6000) })
    .then(r => r.json())
    .then(j => {
      if (j.success === false) throw new Error();
      setText("#sIp", j.ip || "-");
      setText("#sIpSub", `${j.flag?.emoji || ""} ${j.country || ""}`.trim());
    })
    .catch(() => { setText("#sIp", "-"); setText("#sIpSub", "Indonesia 🇮🇩"); });
}
