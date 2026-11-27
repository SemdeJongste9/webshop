layout().then(() => {
  let cat = new URLSearchParams(location.search).get('cat') || '';
  let all = [];
  const draw = () => {
    $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.c === cat));
    $('#title').textContent = cat || 'Alle producten';
    let list = all.filter(p => !cat || p.category === cat);
    const s = $('#sort').value;
    if (s) list = list.sort((a, b) => ((a.sale_price ?? a.price) - (b.sale_price ?? b.price)) * (s === 'asc' ? 1 : -1));
    $('#grid').innerHTML = list.length ? list.map(card).join('') : empty('Er staan hier nog geen producten.');
  };
  $('#tabs').innerHTML = ['', ...C.categories].map(c => `<button data-c="${esc(c)}">${c || 'Alles'}</button>`).join('');
  $$('#tabs button').forEach(b => b.onclick = () => {
    cat = b.dataset.c;
    history.replaceState(null, '', cat ? '?cat=' + encodeURIComponent(cat) : '/shop.html');
    draw();
  });
  $('#sort').onchange = draw;
  api('/products').then(p => { all = p; draw(); }).catch(() => {});
  $$('#tabs button').forEach(b => { if (b.dataset.c === cat) b.classList.add('on'); });
});
