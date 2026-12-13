// Geser kanan di HP untuk kembali
Kiyz.swipe = function () {
  let x = 0, y = 0;
  addEventListener('touchstart', e => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
    if (Math.abs(dx) < 80 || Math.abs(dy) > 60) return;
    const lb = Kiyz.ui.lightbox;
    if (lb.terbuka) lb.geser(dx < 0 ? 1 : -1);
    else if (dx > 0 && Kiyz.router.aktif !== 'home') Kiyz.router.ke('home');
  }, { passive: true });
};
