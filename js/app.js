import { CONFIG } from "./config.js";
import { $, toast } from "./util.js";
import { ICON } from "./ui.js";
import { renderHome, initHome } from "./home.js";
import { renderTools, initTools } from "./tools.js";
import { renderMusic, initMusic, mountPlayer } from "./music.js";
import { startVisitors } from "./visitors.js";

const NAV = [["home", "Home"], ["tools", "Tools"], ["chat", "Chat"], ["music", "Music"], ["profil", "Profil"]];
const LOCKED = new Set(["chat", "profil"]);
const ROUTES = { home: [renderHome, initHome], tools: [renderTools, initTools], music: [renderMusic, initMusic] };

$("#app").innerHTML = `
<header class="top glass">
  <button class="ibtn" id="menuBtn" aria-label="Buka menu">${ICON.menu}</button>
  <a class="brand" href="#home"><img src="assets/icons.png" alt=""><b>${CONFIG.owner.name}</b></a>
  <button class="ibtn" id="themeBtn" aria-label="Ganti tema"></button>
</header>
<aside class="drawer glass" id="drawer">
  <h3>Tim</h3>
  <p><small>Owner :</small> <b>${CONFIG.owner.name}</b> ${ICON.check}</p>
  <p><small>Friends :</small> <b>Yudd</b></p>
  <p><small>Friends :</small> <b>Xryo</b></p>
  <p><small>Support</small> <b>Kalian semua</b></p>
</aside>
<div class="scrim" id="scrim"></div>
<main id="view"></main>
<div id="mini"></div>
<nav class="bar glass">${NAV.map(([k, l]) =>
  `<a href="#${k}" data-k="${k}">${ICON[k]}<span>${l}</span>${LOCKED.has(k) ? `<em>${ICON.lock}</em>` : ""}</a>`).join("")}</nav>
<div id="toast"></div>`;

$("#app img").addEventListener("error", e => e.target.style.display = "none");
mountPlayer($("#mini"));

// Tema
const root = document.documentElement;
function setTheme(t) { root.dataset.theme = t; localStorage.setItem("theme", t); $("#themeBtn").innerHTML = t === "dark" ? ICON.sun : ICON.moon; }
setTheme(localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
$("#themeBtn").onclick = () => setTheme(root.dataset.theme === "dark" ? "light" : "dark");

// Menu kiri
const toggleDrawer = () => { const o = $("#drawer").classList.toggle("open"); $("#scrim").classList.toggle("on", o); };
$("#menuBtn").onclick = toggleDrawer;
$("#scrim").onclick = () => { $("#drawer").classList.remove("open"); $("#scrim").classList.remove("on"); };

// Router hash: halaman ganti, audio tetap jalan
function route() {
  const h = (location.hash || "#home").slice(1);
  const key = NAV.some(n => n[0] === h) ? h : "home";
  document.querySelectorAll(".bar a").forEach(a => a.classList.toggle("on", a.dataset.k === key));
  const v = $("#view");
  if (LOCKED.has(key)) {
    v.innerHTML = `<section class="card glass lock">${ICON.lock}<h2>${NAV.find(n => n[0] === key)[1]} dikunci</h2><p class="muted">Halaman ini belum dibuka.</p></section>`;
    toast("Halaman terkunci");
  } else {
    const [r, i] = ROUTES[key]; v.innerHTML = r(); i();
  }
  window.scrollTo(0, 0);
}
addEventListener("hashchange", route);
route();
startVisitors();
