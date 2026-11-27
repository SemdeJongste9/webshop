# Webshop

## Lokaal starten
1. `cp .env.example .env` en vul de waarden in.
2. `npm install`
3. `npm start` → open http://localhost:3000
4. Log in op /account.html met ADMIN_EMAIL en ADMIN_PASSWORD. Ga daarna naar /admin.html om producten toe te voegen.

## Je winkel aanpassen
- Naam, menu, aankondigingen en hero-slides (foto of video): `public/js/config.js`
- Zet je foto's en video's in `public/media/` en verwijs ernaar, bv. `/media/hero1.mp4`
- Kleuren en lettertype: `public/css/style.css` (bovenaan, de `:root`-variabelen)

## Online zetten via GitHub en Render
1. Maak een repository op github.com en upload de bestanden (zonder `node_modules`, die staat al in .gitignore).
2. Op render.com: New → Blueprint → kies je repository. Render leest `render.yaml`.
3. Vul ADMIN_EMAIL, ADMIN_PASSWORD, BANK_IBAN, BANK_NAME en PAYPAL_ME in.
4. Na de deploy staat je winkel op een `*.onrender.com` adres.

**Let op:** het gratis Render-plan heeft geen blijvende opslag. De database (`data/shop.db`) wordt gewist bij een herstart of nieuwe deploy. Voor echte bestellingen heb je een betaalde schijf nodig, of een externe database.

## Betalen zonder KvK
Bankoverschrijving en PayPal (via PayPal.me) werken zonder zakelijk account. Je markeert bestellingen als "paid" in /admin.html zodra het geld binnen is. iDEAL of kaartbetalingen via een provider vragen meestal wel een KvK.
