// Huruf tempel-tempel ala potongan majalah
Kiyz.ui.ransom = function (teks) {
  const { el } = Kiyz;
  return el('span', { class: 'ransom', 'aria-label': teks, role: 'text' },
    [...teks].map((h, i) => h === ' '
      ? el('span', { class: 'spasi' })
      : el('span', { class: 'v' + ((i * 5 + teks.length) % 4), style: `--r:${((i * 37) % 13) - 6}deg;--i:${i}`, 'aria-hidden': 'true' }, h)));
};
