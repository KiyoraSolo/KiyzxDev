Kiyz.ui.hud = function () {
  const { el, data } = Kiyz;
  const c = data.config;
  const jam = el('span', {});
  const update = () => { jam.textContent = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }); };
  update(); setInterval(update, 10000);
  const tombolKunci = (k, t) => el('span', {}, el('kbd', {}, k), t);
  document.getElementById('hud').append(
    el('div', { class: 'pojok kiri' }, el('span', { class: 'tag' }, 'Portfolio // ' + c.nama)),
    el('div', { class: 'pojok kanan' }, el('span', { class: 'tag terang' }, `${c.peran} · ♥ ${c.waifu}`)),
    el('div', { class: 'bawah' }, tombolKunci('↑↓', 'SELECT'), tombolKunci('ENTER', 'CONFIRM'), tombolKunci('ESC', 'BACK'), jam),
    el('div', { class: 'alat' },
      Kiyz.ui.tema.tombol(),
      Kiyz.fx.suara.tombol(),
      el('a', { class: 'wa-cepat', href: data.linkWA(), target: '_blank', rel: 'noopener' }, 'CHAT WA')));
};
