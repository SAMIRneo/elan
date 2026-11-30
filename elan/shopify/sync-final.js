const fs = require('fs');
const p = 'C:/Users/samir/Desktop/ilane bis/elan/';
let n = 0;
function fix(file, pairs) {
  let t = fs.readFileSync(p + file, 'utf8');
  for (const [a, b] of pairs) {
    if (t.includes(a)) { t = t.split(a).join(b); n++; }
  }
  fs.writeFileSync(p + file, t, 'utf8');
}
// Source du thème : compteurs et sections
fix('shopify/olympus-section.html', [
  ['académie de 30 leçons', 'académie de 9 cours'],
  ['30 leçons, trois parcours.', '9 cours, trois domaines.'],
  ['8 leçons ·', '1 cours ·'], ['12 leçons ·', '4 cours ·'], ['10 leçons ·', '4 cours ·'],
  ['9 leçons', '3 cours'], ['24 leçons', '6 cours'], ['30 leçons', '9 cours'],
  ['Accès communauté', 'Carnet hors-ligne'],
  ['Q&amp;A hebdomadaire', 'Suivi de progression'],
  ['Q&amp;A asynchrone', 'Suivi individualisé']
]);
// Thème local (déjà partiellement corrigé)
fix('shopify/theme/templates/index.liquid', [
  ['acad&#233;mie de 30 le&#231;ons', 'acad&#233;mie de 9 cours'],
  ['30 le&#231;ons, trois parcours.', '9 cours, trois domaines.'],
  ['8 le&#231;ons', '1 cours'], ['12 le&#231;ons', '4 cours'], ['10 le&#231;ons', '4 cours'],
  ['9 le&#231;ons', '3 cours'], ['24 le&#231;ons', '6 cours'], ['30 le&#231;ons', '9 cours'],
  ['Acc&#232;s communaut&#233;', 'Carnet hors-ligne'],
  ['Q&amp;A hebdomadaire', 'Suivi de progression'],
  ['Q&amp;A asynchrone', 'Suivi individualis&#233;']
]);
// Landing : plus de "/mois", FAQ abonnement
fix('landing/index.html', [
  ['3 formules dès 9,90 €/mois', '3 formules en achat unique dès 9,90 €'],
  ['de 9,90 à 39,90 €/mois', 'de 9,90 à 39,90 € en achat unique'],
  ['Que se passe-t-il si j\'annule mon abonnement ?', 'Comment fonctionne l\'achat ?'],
  ['CTA Shopify : abonnements mensuels', 'CTA Shopify : achats uniques']
]);
// CGV de référence = fichier HTML à jour (sans h1 dupliqué, handles longs)
let cgv = fs.readFileSync(p + 'shopify/pages/cgv.html', 'utf8')
  .replace(/<h1[^>]*>[\s\S]*?<\/h1>/, '')
  .split('/pages/retractation').join('/pages/droit-de-retractation')
  .split('/pages/confidentialite').join('/pages/politique-de-confidentialite')
  .split('/pages/cookies').join('/pages/politique-de-cookies');
fs.writeFileSync(p + 'legal/CGV.md', '> Version de référence : `shopify/pages/cgv.html` (achat unique).\n\n' + cgv, 'utf8');
// Handles longs dans les pages légales
for (const f of ['cgv.html','confidentialite.html','cookies.html','mentions-legales.html','retractation.html']) {
  fix('shopify/pages/' + f, [
    ['/pages/retractation', '/pages/droit-de-retractation'],
    ['/pages/confidentialite', '/pages/politique-de-confidentialite'],
    ['/pages/cookies', '/pages/politique-de-cookies']
  ]);
}
console.log('corrections:', n);
