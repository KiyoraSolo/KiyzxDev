// Titik mulai. Tiap bagian dijaga sendiri supaya satu error tidak bikin kosong semua.
(function () {
  function jalan(fn) {
    try { fn(); return true; }
    catch (err) {
      console.error(err);
      var g = document.getElementById('galat');
      if (g) g.textContent = 'Error: ' + err.message;
      return false;
    }
  }
  jalan(function () { Kiyz.ui.tema.pakai(); });
  if (!jalan(function () { Kiyz.router.mulai(); })) return;
  document.getElementById('tunggu').remove();
  [
    function () { Kiyz.ui.hud(); },
    function () { Kiyz.fx.partikel(); },
    function () { Kiyz.fx.parallax(); },
    function () { Kiyz.fx.kursor(); },
    function () { Kiyz.keyboard(); },
    function () { Kiyz.swipe(); },
    function () { Kiyz.fx.tilt(); },
    function () { Kiyz.fx.boot(); }
  ].forEach(jalan);
})();
