Kiyz.screens.gallery = (() => {
  let filter = 'Semua';
  return () => {
    const { el, img, data, ui } = Kiyz;
    const grid = el('div', { class: 'galeri' });
    const chips = ['Semua', ...new Set(data.gallery.map(g => g.k))].map(k =>
      el('button', { class: 'chip', onclick: () => { filter = k; isi(); Kiyz.fx.suara.klik(); } }, k));
    function isi() {
      const daftar = data.gallery.filter(g => filter === 'Semua' || g.k === filter);
      chips.forEach(c => c.setAttribute('aria-pressed', c.textContent === filter));
      grid.innerHTML = '';
      grid.append(...daftar.map((g, i) =>
        el('button', { style: `--d:${i * 35}ms`, onclick: () => ui.lightbox.buka(daftar, i), 'aria-label': 'Buka foto ' + (i + 1) },
          img(g.f, 'Yuuka Hayase', { loading: 'lazy' }),
          el('span', {}, `#${String(i + 1).padStart(2, '0')} ${g.k}`))));
    }
    isi();
    return ui.layar('Gallery', el('div', { class: 'chips' }, chips), grid);
  };
})();
