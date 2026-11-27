layout().then(() => {
  const slug = new URLSearchParams(location.search).get('p');
  let size = null;
  api('/products/' + encodeURIComponent(slug)).then(p => {
    $('#p').innerHTML = `
      <div class="ph">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}">` : ''}</div>
      <div>
        <h1>${esc(p.name)}</h1>
        <p>${p.sale_price ? `<s>${eur(p.price)}</s> <b class="sale">${eur(p.sale_price)}</b>` : eur(p.price)}</p>
        <p>${esc(p.description)}</p>
        <div class="sizes">${p.sizes.split(',').map(s => `<button>${esc(s.trim())}</button>`).join('')}</div>
        <button class="btn" id="add" ${p.stock < 1 ? 'disabled' : ''}>${p.stock < 1 ? 'Uitverkocht' : 'In winkelmand'}</button>
        <p class="err" id="e"></p>
      </div>`;
    $$('.sizes button').forEach(b => b.onclick = () => {
      size = b.textContent;
      $$('.sizes button').forEach(x => x.classList.toggle('on', x === b));
    });
    $('#add').onclick = () => {
      if (!size) return $('#e').textContent = 'Kies eerst een maat.';
      cart.add(p, size);
      location.href = '/checkout.html';
    };
  }).catch(e => $('#p').innerHTML = empty(e.message));
});
