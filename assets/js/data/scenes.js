// Tiap balik ke Beranda, ganti ke adegan berikutnya. Teks buatan sendiri, bukan dialog resmi.
Kiyz.data.scenes = [
  { art: 'kaget',         kata: 'Selamat datang, Sensei!',            judul: 'TAKE A LOOK AT MY WORK', intro: 'Gua bikin website yang rapi, cepat, dan punya karakter. Ditemani bendahara Seminar paling teliti.' },
  { art: 'kacamata',      kata: 'Struknya sudah saya periksa, ya.',   judul: 'WELCOME BACK',           intro: 'Balik lagi? Mantap. Cek project gua, semuanya dihitung matang.' },
  { art: 'kursi',         kata: 'Eh, sudah balik lagi?',              judul: 'MISSED SOMETHING?',      intro: 'Masih ada Skills dan Gallery kalau belum sempat dilihat.' },
  { art: 'lembur',        kata: 'Lembur lagi?! Siapa yang bayar?!',   judul: 'NIGHT SHIFT MODE',       intro: 'Ngoding sampai malam, yang penting hasilnya jadi.' },
  { art: 'sofa',          kata: 'Istirahat dulu lima menit.',         judul: 'TAKE A BREAK',           intro: 'Santai dulu. Kalau ada ide project, langsung aja ke Contact.' },
  { art: 'hello-seminar', kata: 'Halo lagi! Jangan lupa mampir grup.', judul: "LET'S TALK",            intro: 'WhatsApp, Telegram, saluran, dan grup: semua ada di halaman Contact.' }
];
// Urutan disimpan supaya refresh juga ganti
Kiyz.data.adeganBaru = function () {
  var n = (parseInt(Kiyz.simpan.get('adegan', '-1'), 10) + 1) % Kiyz.data.scenes.length;
  Kiyz.simpan.set('adegan', n);
  return Kiyz.data.scenes[n];
};
