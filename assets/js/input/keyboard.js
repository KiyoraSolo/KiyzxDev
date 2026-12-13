Kiyz.keyboard = function () {
  addEventListener('keydown', e => {
    const lb = Kiyz.ui.lightbox;
    if (lb.terbuka) {
      if (e.key === 'Escape') lb.tutup();
      if (e.key === 'ArrowLeft') lb.geser(-1);
      if (e.key === 'ArrowRight') lb.geser(1);
      return;
    }
    if (e.key === 'Escape') return Kiyz.router.ke('home');
    if (Kiyz.router.aktif !== 'home') return;
    const home = Kiyz.screens.home;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); home.gerak(e.key === 'ArrowUp' ? -1 : 1); }
    if (e.key === 'Enter' && !e.target.closest('a,button')) home.pilih();
  });
};
