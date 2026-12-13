// Kartu project miring mengikuti mouse
Kiyz.fx.tilt = function () {
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const k = e.target.closest && e.target.closest('.kartu');
    document.querySelectorAll('.kartu').forEach(x => { if (x !== k) x.style.transform = ''; });
    if (!k) return;
    const r = k.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    k.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
  });
};
