# Webshop

## Starten
1. `cp .env.example .env` en vul in (of zet de variabelen in je terminal)
2. `npm install && npm start` → http://localhost:3000
3. Log in op /account.html met ADMIN_EMAIL / ADMIN_PASSWORD, ga naar /admin.html en voeg producten toe.

## Aanpassen
- Merknaam, menu, hero-slides (foto/video): `public/js/config.js`; bestanden in `public/media/`
- Kleuren/lettertype: `public/css/style.css`

## Gratis online
Render.com: push naar GitHub → New → Blueprint (leest `render.yaml`). Let op: gratis Render heeft geen blijvende schijf,
dus de SQLite-database wordt bij herstart gewist. Voor blijvende data: Railway/Fly.io met volume, of stap over op Postgres/Turso.

## Betalen zonder KvK
Bankoverschrijving en PayPal.me zijn ingebouwd (`src/payments/index.js`); je zet bestellingen in /admin.html op "paid".
iDEAL/kaart via Mollie of Stripe vereist doorgaans een KvK; voeg dan een provider toe in dezelfde map.
