// Halo kecil mengikuti kursor (hanya di perangkat bermouse)
Kiyz.fx.kursor = function () {
  if (!matchMedia('(pointer: fine)').matches) return;
  const k = Kiyz.el('div', { class: 'kursor', hidden: '' });
  document.body.append(k);
  addEventListener('pointermove', e => {
    k.hidden = false;
    k.style.left = e.clientX + 'px';
    k.style.top = (e.clientY - 18) + 'px';
  });
};
