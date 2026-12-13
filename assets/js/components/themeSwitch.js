Kiyz.ui.tema = (() => {
  const daftar = ['biru', 'ungu', 'merah'];
  let aktif = Kiyz.simpan.get('tema', 'biru');
  const pakai = () => { document.documentElement.dataset.tema = aktif; };
  return {
    pakai,
    tombol() {
      const b = Kiyz.el('button', { onclick: () => {
        aktif = daftar[(daftar.indexOf(aktif) + 1) % daftar.length];
        pakai(); Kiyz.simpan.set('tema', aktif); b.textContent = 'TEMA: ' + aktif.toUpperCase();
      } }, 'TEMA: ' + aktif.toUpperCase());
      return b;
    }
  };
})();
