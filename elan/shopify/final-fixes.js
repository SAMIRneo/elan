const fs = require('fs');
const path = require('path');
const base = 'C:/Users/samir/Desktop/ilane bis/elan';
let n = 0;
function edit(p, pairs) {
  if (!fs.existsSync(p)) { console.log('MANQUANT', p); return; }
  let t = fs.readFileSync(p, 'utf8');
  for (const [a, b] of pairs) {
    if (t.includes(a)) { t = t.split(a).join(b); n++; }
  }
  fs.writeFileSync(p, t, 'utf8');
}
// A1 + A4 + compteurs dans le thème publié localement
edit(base + '/shopify/theme/templates/index.liquid', [
  ['aec1bs-2m.myshopify.com', 'elan-fr.myshopify.com'],
  ['en **achat unique**', 'en <strong>achat unique</strong>'],
  ['9 leçons', '3 cours'], ['24 leçons', '6 cours'], ['30 leçons', '9 cours']
]);
// A2 : bouton checkout dans le panier local
edit(base + '/shopify/theme/templates/cart.liquid', [
  ['<p><a href="/collections/all" style="color:#d9b46a">Voir les formules →</a></p>',
   '<p style="margin:24px 0"><a href="/checkout" style="display:inline-block;padding:14px 28px;background:#d9b46a;color:#1a1206;font-weight:700;border-radius:3px">Passer commande →</a></p><p><a href="/collections/all" style="color:#d9b46a">Voir les formules →</a></p>']
]);
// Libre dans les cours et pages
for (const d of ['shopify/cours', 'shopify/pages', 'shopify/landing']) {
  const dir = path.join(base, d);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (!fs.statSync(p).isFile()) continue;
    let t = fs.readFileSync(p, 'utf8');
    if (t.includes('aec1bs-2m.myshopify.com')) { fs.writeFileSync(p, t.split('aec1bs-2m.myshopify.com').join('elan-fr.myshopify.com'), 'utf8'); n++; }
  }
}
// C1 : remplacer le vieux brouillon d'abonnement
const cgv = fs.readFileSync(base + '/shopify/pages/cgv.html', 'utf8');
fs.writeFileSync(base + '/legal/CGV.md', '> Version de référence : `shopify/pages/cgv.html` (achat unique).\n\n' + cgv, 'utf8');
console.log('remplacements:', n);
