// Sapuan diagonal; konten diganti saat layar tertutup
Kiyz.fx.transisi = (() => {
  let t1, t2;
  return function (ganti) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return ganti();
    const w = document.getElementById('wipe');
    clearTimeout(t1); clearTimeout(t2);
    w.classList.remove('jalan'); void w.offsetWidth; w.classList.add('jalan');
    Kiyz.fx.suara.klik(300);
    t1 = setTimeout(ganti, 380);
    t2 = setTimeout(() => w.classList.remove('jalan'), 850);
  };
})();
