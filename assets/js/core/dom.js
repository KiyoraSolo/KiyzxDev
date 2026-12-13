// Pembuat elemen: Kiyz.el('div', {class:'x'}, anak1, anak2)
Kiyz.el = function (tag, props, ...anak) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  e.append(...anak.flat().filter(a => a !== null && a !== undefined));
  return e;
};
Kiyz.img = (nama, alt = 'Yuuka Hayase', props = {}) =>
  Kiyz.el('img', { src: `assets/img/${nama}.webp`, alt, ...props });
