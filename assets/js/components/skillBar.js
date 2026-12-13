Kiyz.ui.skill = function ([nama, nilai]) {
  const { el } = Kiyz;
  const isi = el('i', {});
  setTimeout(() => { isi.style.width = nilai + '%'; }, 60);
  return el('div', { class: 'skill' },
    el('p', {}, el('span', {}, nama), el('span', {}, nilai + '%')),
    el('div', { class: 'bar' }, isi));
};
