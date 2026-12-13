// Layar pembuka, tampil sekali per sesi, bisa diketuk untuk lewati
Kiyz.fx.boot = function () {
  try { if (sessionStorage.getItem('kiyz_boot')) return; sessionStorage.setItem('kiyz_boot', '1'); } catch {}
  const { el, ui, img } = Kiyz;
  const b = el('div', { id: 'boot' },
    img('face-kacamata'),
    ui.ransom('KiyzDev'),
    el('div', { class: 'muat' }, el('i', {})),
    el('small', {}, 'MENGHITUNG ANGGARAN...'));
  const tutup = () => { b.classList.add('pergi'); setTimeout(() => b.remove(), 450); };
  b.addEventListener('click', tutup);
  document.body.append(b);
  setTimeout(tutup, 1600);
};
