Kiyz.ui.layar = function (judul, ...isi) {
  const { el } = Kiyz;
  return el('section', { class: 'layar' },
    el('header', { class: 'layar-head' },
      el('h2', {}, Kiyz.ui.ransom(judul)),
      el('button', { class: 'kembali', onclick: () => Kiyz.router.ke('home') }, 'ESC · BACK')),
    isi);
};
