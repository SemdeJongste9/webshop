layout().then(me => {
  if (me) return showAccount(me);
  $('#box').innerHTML = `
    <div class="two">
      <form class="f" id="login">
        <h2>Inloggen</h2>
        <input name="email" type="email" placeholder="E-mailadres" required>
        <input name="password" type="password" placeholder="Wachtwoord" required>
        <button class="btn">Inloggen</button><p class="err"></p>
      </form>
      <form class="f" id="register">
        <h2>Account maken</h2>
        <input name="name" placeholder="Naam" required>
        <input name="email" type="email" placeholder="E-mailadres" required>
        <input name="password" type="password" placeholder="Wachtwoord (minimaal 8 tekens)" minlength="8" required>
        <button class="btn">Registreren</button><p class="err"></p>
      </form>
    </div>`;
  [['login', 'login'], ['register', 'register']].forEach(([formId, path]) => {
    $('#' + formId).onsubmit = async e => {
      e.preventDefault();
      try {
        await api('/auth/' + path, Object.fromEntries(new FormData(e.target)));
        location.href = new URLSearchParams(location.search).get('next') || '/account.html';
      } catch (err) { $('.err', e.target).textContent = err.message; }
    };
  });
});

async function showAccount(me) {
  const orders = await api('/orders').catch(() => []);
  $('#box').innerHTML = `
    <div class="row"><h2>Hoi ${esc(me.name)}</h2><button class="btn ghost" id="out">Uitloggen</button></div>
    <h3>Mijn bestellingen</h3>
    ${orders.length ? `<table><tr><th>Nr</th><th>Datum</th><th>Totaal</th><th>Status</th></tr>
      ${orders.map(o => `<tr><td>#${o.id}</td><td>${o.created.slice(0, 10)}</td><td>${eur(o.total)}</td><td>${esc(o.status)}</td></tr>`).join('')}
    </table>` : empty('Je hebt nog geen bestellingen.')}`;
  $('#out').onclick = async () => { await api('/auth/logout', {}); location.href = '/'; };
}
