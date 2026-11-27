let me = null;
layout().then(u => { me = u; draw(); });

function draw() {
  const c = cart.get();
  $('#items').innerHTML = c.length
    ? c.map((i, n) => `
        <div class="line">
          <div class="th">${i.image ? `<img src="${esc(i.image)}" alt="">` : ''}</div>
          <div><b>${esc(i.name)}</b><br>Maat ${esc(i.size)} · ${eur(i.price)} × ${i.qty}</div>
          <button class="btn ghost" data-n="${n}" aria-label="Verwijderen">✕</button>
        </div>`).join('')
    : empty('Je winkelmand is leeg. <a href="/shop.html">Naar de shop</a>');
  $$('[data-n]').forEach(b => b.onclick = () => {
    const cc = cart.get(); cc.splice(+b.dataset.n, 1); cart.save(cc); draw();
  });

  const sub = c.reduce((a, i) => a + i.price * i.qty, 0);
  const ship = !c.length || sub >= 75 ? 0 : 4.95;
  $('#totals').innerHTML = c.length
    ? `Subtotaal ${eur(sub)}<br>Verzending ${ship ? eur(ship) : 'Gratis'}<br><b>Totaal ${eur(sub + ship)}</b>` : '';

  if (!c.length) return $('#side').innerHTML = '';
  if (!me) return $('#side').innerHTML = '<a class="btn" href="/account.html?next=/checkout.html">Log in om af te rekenen</a>';

  api('/orders/methods').then(methods => {
    $('#side').innerHTML = `
      <h2>Afrekenen</h2>
      <form class="f" id="checkout">
        <input name="street" placeholder="Straat en huisnummer" required>
        <input name="zip" placeholder="Postcode" required>
        <input name="city" placeholder="Plaats" required>
        <select name="method">${methods.map(m => `<option value="${m.id}">${esc(m.label)}</option>`).join('')}</select>
        <button class="btn">Bestelling plaatsen</button>
        <p class="err"></p>
      </form>`;
    $('#checkout').onsubmit = async e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(e.target));
      try {
        const r = await api('/orders', { items: c, method: d.method, address: { street: d.street, zip: d.zip, city: d.city } });
        cart.save([]);
        $('.wrap').innerHTML = `<div class="ok">
          <h2>Bedankt voor je bestelling #${r.id}</h2>
          <p>${esc(r.message)}</p>
          ${r.url ? `<a class="btn" href="${esc(r.url)}">Betaal met PayPal</a>` : ''}
        </div>`;
      } catch (err) { $('.err', e.target).textContent = err.message; }
    };
  });
}
