// Bunyi klik dibuat langsung di browser, default mati
Kiyz.fx.suara = (() => {
  let nyala = Kiyz.simpan.get('suara', '0') === '1', ctx;
  function klik(freq = 620) {
    if (!nyala) return;
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'square'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.05, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    o.connect(g).connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + 0.09);
  }
  const label = () => 'SFX: ' + (nyala ? 'ON' : 'OFF');
  return {
    klik,
    tombol() {
      const b = Kiyz.el('button', { onclick: () => {
        nyala = !nyala; Kiyz.simpan.set('suara', nyala ? '1' : '0'); b.textContent = label(); klik(900);
      } }, label());
      return b;
    }
  };
})();
