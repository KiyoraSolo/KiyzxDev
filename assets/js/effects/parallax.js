// Foto di home ikut gerak sedikit mengikuti mouse
Kiyz.fx.parallax = function () {
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const art = document.querySelector('.home-art img');
    if (art) art.style.translate = `${(e.clientX / innerWidth - .5) * -14}px 0`;
  });
};
