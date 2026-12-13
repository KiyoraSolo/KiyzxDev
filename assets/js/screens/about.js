Kiyz.screens.about = () => {
  const { el, img, data, ui } = Kiyz;
  return ui.layar('About',
    el('div', { class: 'about' },
      el('figure', { class: 'polaroid' }, img('portrait-hello'), el('figcaption', {}, data.config.waifu + ' ♥')),
      el('div', { class: 'about-teks' }, data.about.map(t => el('p', {}, t)))),
    el('div', { class: 'ekspresi' }, data.ekspresi.map(n => img(n))));
};
