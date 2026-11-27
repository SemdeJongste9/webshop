layout().then(() => {
  // Slider
  const track = $('#track');
  track.innerHTML = C.slides.map(s => `
    <a class="slide" href="${esc(s.link || '/shop.html')}">
      ${s.src ? (s.type === 'video'
        ? `<video src="${esc(s.src)}" autoplay muted loop playsinline></video>`
        : `<img src="${esc(s.src)}" alt="">`) : ''}
      <div class="txt"><h2>${esc(s.title)}</h2><span class="btn light">${esc(s.cta || 'Shop nu')}</span></div>
    </a>`).join('');
  $('#dots').innerHTML = C.slides.map((_, i) => `<i data-i="${i}"></i>`).join('');

  let cur = 0;
  const go = i => {
    cur = (i + C.slides.length) % C.slides.length;
    track.scrollTo({ left: track.clientWidth * cur, behavior: 'smooth' });
  };
  track.onscroll = () => {
    cur = Math.round(track.scrollLeft / track.clientWidth);
    $$('#dots i').forEach((d, i) => d.classList.toggle('on', i === cur));
  };
  track.onscroll();
  $$('#dots i').forEach(d => d.onclick = () => go(+d.dataset.i));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && C.slides.length > 1) {
    setInterval(() => go(cur + 1), 6000);
  }

  // Categorie-tegels
  const tiles = C.tiles.length ? C.tiles : C.categories.slice(0, 4).map(label => ({ label }));
  $('#tiles').innerHTML = tiles.map(t => `
    <a class="tile" href="/shop.html?cat=${encodeURIComponent(t.label)}">
      ${t.image ? `<img src="${esc(t.image)}" alt="">` : ''}<span>${esc(t.label)}</span>
    </a>`).join('');

  // Producten per categorie
  let all = [];
  const show = cat => {
    $$('#tabs button').forEach(b => b.classList.toggle('on', b.textContent === cat));
    const list = all.filter(p => p.category === cat).slice(0, 8);
    $('#grid').innerHTML = list.length ? list.map(card).join('') : empty('Nog geen producten in deze categorie.');
  };
  $('#tabs').innerHTML = C.categories.map(c => `<button>${esc(c)}</button>`).join('');
  $$('#tabs button').forEach(b => b.onclick = () => show(b.textContent));
  api('/products').then(p => { all = p; show(C.categories[0]); }).catch(() => {});
});
