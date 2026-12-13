// Pindah layar lewat #hash, jadi tombol back HP juga jalan
Kiyz.router = (() => {
  let sekarang = null;
  const nama = () => {
    const h = location.hash.slice(1);
    return Kiyz.screens[h] ? h : 'home';
  };
  function tampil() {
    sekarang = nama();
    const app = document.getElementById('app');
    app.innerHTML = '';
    app.appendChild(Kiyz.screens[sekarang]());
    Kiyz.bus.emit('layar', sekarang);
  }
  return {
    mulai() {
      window.addEventListener('hashchange', () => {
        Kiyz.ui.lightbox.tutup();
        Kiyz.fx.transisi(tampil);
      });
      tampil();
    },
    ke(n) { location.hash = n === 'home' ? '' : n; },
    get aktif() { return sekarang; }
  };
})();
