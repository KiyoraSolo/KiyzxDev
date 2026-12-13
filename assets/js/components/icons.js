// Ikon garis sederhana
Kiyz.ui.ikon = function (nama) {
  const p = {
    chat:  'M4 5h16v11H10l-5 4v-4H4z',
    kirim: 'M3 11l18-7-4 17-6-5zM11 16l10-12',
    toa:   'M4 10v4h3l9 5V5l-9 5zM19 9v6M7 14l2 6',
    grup:  'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-8 12-8 12 0M16 11a3 3 0 0 0 0-6M17 14c3 0 4 3 4 6',
    telp:  'M6 3l4 1 1 5-3 2c2 3 3 4 6 6l2-3 5 1 0 4c-9 4-20-7-15-16z'
  };
  const s = document.createElement('span');
  s.className = 'ikon';
  s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${p[nama]}"/></svg>`;
  return s;
};
