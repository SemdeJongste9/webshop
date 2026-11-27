// ==== HIER PAS JE JE WINKEL AAN ====
window.CONFIG = {
  brand: 'JOUWMERK',                       // later vervangen door je bedrijfsnaam
  announcement: ['Gratis verzending vanaf €75', 'Retouren binnen 14 dagen'],
  categories: ['T-shirts', 'Longsleeves', 'Broeken', 'Vesten', 'Hoodies', 'Tracksuits'],
  // Hero-slides. type: 'image' of 'video'. Zet je bestand in public/media/ en vul src in, bv. '/media/hero1.jpg'.
  // Laat src leeg voor een grijze placeholder.
  slides: [
    { type: 'image', src: '', title: 'Nieuwe collectie', cta: 'Shop nu', link: '/shop.html' },
    { type: 'video', src: '', title: 'Dit seizoen', cta: 'Bekijk alles', link: '/shop.html' }
  ],
  // Categorie-tegels op de homepagina. Leeg = automatisch uit de categorieën hierboven.
  tiles: []
};
