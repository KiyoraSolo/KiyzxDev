Kiyz.screens.projects = () => Kiyz.ui.layar('Projects',
  Kiyz.el('div', { class: 'grid' }, Kiyz.data.projects.map(Kiyz.ui.kartuProject)));
