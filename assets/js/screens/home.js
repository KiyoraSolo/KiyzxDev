Kiyz.screens.home = (() => {
  let pilih = 0, items = [], art = null, balon = null, timer;
  function sorot(n, bunyi = true) {
    const menu = Kiyz.data.menu;
    n = (n + menu.length) % menu.length;
    if (n === pilih && items[n].classList.contains('aktif')) return;
    pilih = n;
    items.forEach((li, i) => li.classList.toggle('aktif', i === n));
    art.classList.add('ganti');
    balon.textContent = menu[n].kata;
    clearTimeout(timer);
    timer = setTimeout(() => { art.src = `assets/img/${menu[n].art}.webp`; art.classList.remove('ganti'); }, 150);
    if (bunyi) Kiyz.fx.suara.klik();
  }
  function layar() {
    const { el, img, data } = Kiyz;
    const adegan = data.adeganBaru();
    art = img(adegan.art);
    balon = el('p', { class: 'balon' }, adegan.kata);
    items = data.menu.map((m, i) => el('li', { class: i === pilih ? 'aktif' : '' },
      el('button', { onpointerenter: e => e.pointerType === 'mouse' && sorot(i), onfocus: () => sorot(i), onclick: () => Kiyz.router.ke(m.id) },
        Kiyz.ui.ransom(m.label))));
    return el('div', { class: 'home' },
      el('div', { class: 'home-art', onclick: () => {
        const a = data.adeganBaru();
        art.src = `assets/img/${a.art}.webp`;
        balon.textContent = a.kata;
        Kiyz.fx.suara.klik(800);
      } }, art, balon),
      el('div', { class: 'home-kiri' },
        el('small', {}, adegan.judul),
        el('h1', {}, Kiyz.ui.ransom(data.config.nama)),
        el('p', { class: 'intro' }, adegan.intro),
        el('ul', { class: 'menu' }, items)));
  }
  layar.gerak = d => sorot(pilih + d);
  layar.pilih = () => Kiyz.router.ke(Kiyz.data.menu[pilih].id);
  return layar;
})();
