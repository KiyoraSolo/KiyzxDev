import { CONFIG } from "./config.js";
import { $ } from "./util.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, onValue, runTransaction, set, push, onDisconnect } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

export const S = { total: "…", online: "…" };
export function paint() {
  const t = $("#vTotal"), o = $("#vOnline");
  if (t) t.textContent = S.total;
  if (o) o.textContent = S.online;
}
export function startVisitors() {
  try {
    const db = getDatabase(initializeApp(CONFIG.firebase));
    const total = ref(db, "stats/total");
    if (!sessionStorage.getItem("counted")) {
      runTransaction(total, v => (v || 0) + 1).catch(() => {});
      sessionStorage.setItem("counted", "1");
    }
    onValue(total, s => { S.total = (s.val() || 0).toLocaleString("id-ID"); paint(); });
    const me = push(ref(db, "presence"));
    set(me, true).catch(() => {});
    onDisconnect(me).remove();
    onValue(ref(db, "presence"), s => { S.online = s.numChildren(); paint(); });
  } catch { S.total = S.online = "-"; paint(); }
}
