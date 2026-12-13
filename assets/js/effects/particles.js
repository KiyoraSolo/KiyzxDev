// Halo melayang di background
Kiyz.fx.partikel = function (jumlah = 10) {
  const bg = document.getElementById('bg');
  for (let i = 0; i < jumlah; i++) {
    const w = 30 + Math.random() * 90;
    bg.append(Kiyz.el('i', { class: 'halo', style:
      `left:${Math.random() * 100}%;top:${100 + Math.random() * 10}%;width:${w}px;height:${w / 3}px;` +
      `animation-duration:${14 + Math.random() * 18}s;animation-delay:-${Math.random() * 30}s` }));
  }
};
