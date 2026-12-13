Kiyz.screens.skills = () => {
  const { el, data, ui } = Kiyz;
  return ui.layar('Skills',
    el('div', { class: 'dua' }, data.skills.map(g =>
      el('div', { class: 'kotak' }, el('h3', {}, g.grup), g.isi.map(ui.skill)))));
};
