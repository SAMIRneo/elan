const fs = require('fs');
const p = 'C:/Users/samir/Desktop/ilane bis/elan/';
const files = ['landing/index.html','shopify/produits-elan-achat-unique.csv','shopify/pages/cgv.html','shopify/theme/templates/index.liquid'];
let n = 0;
for (const f of files) {
  let t = fs.readFileSync(p + f, 'utf8');
  for (const [a,b] of [['9 leçons','3 cours'],['24 leçons','6 cours'],['30 leçons','9 cours'],['Oui, 9 cours','Oui, 9 cours']]) {
    if (t.includes(a)) { t = t.split(a).join(b); n++; }
  }
  fs.writeFileSync(p + f, t, 'utf8');
}
// Archive : ancien catalogue 30 leçons
const old = p + 'shopify/cours.html';
let t = fs.readFileSync(old, 'utf8');
if (!t.includes('ARCHIVE')) {
  t = t.replace('<body>', '<body><div style="padding:16px;background:#ffb347;color:#1a1206;text-align:center"><strong>ARCHIVE :</strong> ancien catalogue 30 leçons. Le catalogue actuel est <a href="cours/index.html">9 cours</a>.</div>');
  fs.writeFileSync(old, t, 'utf8');
}
console.log('remplacements:', n);
