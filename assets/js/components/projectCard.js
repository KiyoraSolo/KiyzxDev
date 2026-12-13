Kiyz.ui.kartuProject = function (p, i) {
  const { el, img } = Kiyz;
  return el('article', { class: 'kartu', style: `--r:${i % 2 ? 1.2 : -1.2}deg` },
    img(p.foto),
    el('div', { class: 'kartu-isi' },
      el('span', { class: 'lencana' }, p.tipe),
      el('h3', {}, p.judul),
      el('p', {}, p.isi),
      p.link ? el('a', { class: 'tombol', href: p.link }, 'LIHAT +') : null));
};
