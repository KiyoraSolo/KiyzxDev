Kiyz.screens.contact = () => {
  const { el, img, data, ui } = Kiyz;
  return ui.layar('Contact',
    el('div', { class: 'kontak' },
      el('div', { class: 'kontak-foto' }, img('hello-seminar'),
        el('p', { class: 'balon' }, 'Pilih salurannya, Sensei!')),
      el('div', { class: 'kontak-list' }, data.contacts.map((c, i) =>
        el('a', { class: 'saluran', href: c.href(), target: '_blank', rel: 'noopener', style: `--w:${c.warna};--d:${i * 80}ms` },
          ui.ikon(c.ikon),
          el('span', { class: 'saluran-teks' }, el('b', {}, c.judul), c.isi),
          el('span', { class: 'aksi' }, c.aksi + ' ▶'))))));
};
