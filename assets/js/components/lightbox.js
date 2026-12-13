Kiyz.ui.lightbox = (() => {
  let daftar = [], i = 0;
  const box = () => document.getElementById('lightbox');
  function gambar() {
    const { el, img } = Kiyz;
    box().innerHTML = '';
    box().append(
      img(daftar[i].f),
      el('p', {}, `${i + 1} / ${daftar.length}`),
      el('button', { class: 'tutup', onclick: tutup }, 'TUTUP ✕'),
      el('button', { class: 'prev', onclick: () => geser(-1) }, '◀ PREV'),
      el('button', { class: 'next', onclick: () => geser(1) }, 'NEXT ▶'));
  }
  function geser(d) { i = (i + d + daftar.length) % daftar.length; gambar(); }
  function tutup() { box().hidden = true; }
  return {
    buka(list, n) { daftar = list; i = n; gambar(); box().hidden = false; },
    tutup, geser,
    get terbuka() { return !box().hidden; }
  };
})();
