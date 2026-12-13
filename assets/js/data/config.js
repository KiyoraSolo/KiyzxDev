// UBAH DATA PRIBADI DI SINI
Kiyz.data.config = {
  nama: 'KiyzDev',
  peran: 'Web Developer',
  waifu: 'Yuuka Hayase',
  wa: '6283152561195',
  pesan: 'Halo KiyzDev, gua liat portofolio lu. Mau ngobrol soal project nih.',
  intro: 'Gua bikin website yang rapi, cepat, dan punya karakter. Ditemani bendahara Seminar paling teliti.'
};
Kiyz.data.linkWA = () =>
  `https://wa.me/${Kiyz.data.config.wa}?text=${encodeURIComponent(Kiyz.data.config.pesan)}`;
