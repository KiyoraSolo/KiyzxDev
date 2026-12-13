// Kalau ada file yang gagal, tulis penyebabnya di layar (bukan diam kosong)
window.addEventListener('error', function (e) {
  var g = document.getElementById('galat');
  var file = (e.target && (e.target.src || e.target.href)) || e.filename || '';
  if (g) g.textContent = 'Gagal: ' + file.split('/').slice(-2).join('/') + ' ' + (e.message || '');
}, true);
