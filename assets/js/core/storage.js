// localStorage yang aman
Kiyz.simpan = {
  get(k, def) { try { var v = localStorage.getItem('kiyz_' + k); return v === null ? def : v; } catch { return def; } },
  set(k, v) { try { localStorage.setItem('kiyz_' + k, v); } catch {} }
};
