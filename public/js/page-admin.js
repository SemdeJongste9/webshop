layout().then(me => {
  if (!me || me.role !== 'admin') {
    return $('#a').innerHTML = empty('Alleen voor beheerders. <a href="/account.html">Inloggen</a>');
  }
  $('#a').innerHTML = `
    <h2>Product toevoegen</h2>
    <form class="f" id="newp">
      <input name="name" placeholder="Naam" required>
      <select name="category">${C.categories.map(c => `<option>${esc(c)}</option>`).join('')}</select>
      <input name="price" type="number" step="0.01" min="0" placeholder="Prijs" required>
      <input name="sale_price" type="number" step="0.01" min="0" placeholder="Actieprijs (optioneel)">
      <input name="sizes" placeholder="Maten, bv. S,M,L,XL">
      <input name="stock" type="number" min="0" placeholder="Voorraad">
      <input name="image" placeholder="Afbeelding, bv. /media/shirt.jpg">
      <textarea name="description" placeholder="Omschrijving"></textarea>
      <button class="btn">Opslaan</button><p class="err"></p>
    </form>
    <h2 style="margin-top:40px">Producten</h2><div id="plist"></div>
    <h2 style="margin-top:40px">Bestellingen</h2><div id="olist"></div>`;

  $('#newp').onsubmit = async e => {
    e.preventDefault();
    try {
      await api('/admin/products', Object.fromEntries(new FormData(e.target)));
      e.target.reset();
      $('.err', e.target).textContent = '';
      load();
    } catch (err) { $('.err', e.target).textContent = err.message; }
  };
  load();
});

async function load() {
  const [products, orders] = await Promise.all([api('/products'), api('/admin/orders')]);
  $('#plist').innerHTML = products.length
    ? products.map(p => `<div class="line"><div>${esc(p.name)} · ${esc(p.category)} · ${eur(p.price)} · voorraad ${p.stock}</div>
        <button class="btn ghost" data-d="${p.id}">Verwijderen</button></div>`).join('')
    : empty('Nog geen producten.');
  $('#olist').innerHTML = orders.length
    ? `<table><tr><th>Nr</th><th>Klant</th><th>Totaal</th><th>Methode</th><th>Status</th></tr>
      ${orders.map(o => `<tr><td>#${o.id}</td><td>${esc(o.email)}</td><td>${eur(o.total)}</td><td>${esc(o.method)}</td>
        <td><select data-o="${o.id}">${['new', 'awaiting_payment', 'paid', 'shipped', 'cancelled']
          .map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('')}
      </table>`
    : empty('Nog geen bestellingen.');
  $$('[data-d]').forEach(b => b.onclick = async () => {
    if (!confirm('Dit product verwijderen?')) return;
    await api('/admin/products/' + b.dataset.d, null, 'DELETE'); load();
  });
  $$('[data-o]').forEach(s => s.onchange = () =>
    api('/admin/orders/' + s.dataset.o + '/status', { status: s.value }).catch(e => alert(e.message)));
}
