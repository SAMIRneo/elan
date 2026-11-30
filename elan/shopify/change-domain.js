const fs = require('fs');
const path = require('path');
const roots = [
  'C:/Users/samir/Desktop/ilane bis/elan/shopify/cours',
  'C:/Users/samir/Desktop/ilane bis/elan/shopify/theme',
  'C:/Users/samir/Desktop/ilane bis/elan/shopify/olympus-section.html',
  'C:/Users/samir/Desktop/ilane bis/elan/shopify/pages',
  'C:/Users/samir/Desktop/ilane bis/elan/shopify/produits-elan-achat-unique.csv',
  'C:/Users/samir/Desktop/ilane bis/elan/landing/index.html'
];
const OLD = 'aec1bs-2m.myshopify.com';
const NEW = 'elan-fr.myshopify.com';
let changed = 0;
for (const root of roots) {
  if (!fs.existsSync(root)) continue;
  const stat = fs.statSync(root);
  if (stat.isFile()) {
    const t = fs.readFileSync(root, 'utf8');
    if (t.includes(OLD)) { fs.writeFileSync(root, t.split(OLD).join(NEW), 'utf8'); changed++; console.log('maj', path.basename(root)); }
    continue;
  }
  for (const f of fs.readdirSync(root)) {
    const p = path.join(root, f);
    if (!fs.statSync(p).isFile()) continue;
    const t = fs.readFileSync(p, 'utf8');
    if (t.includes(OLD)) { fs.writeFileSync(p, t.split(OLD).join(NEW), 'utf8'); changed++; console.log('maj', p.slice(p.indexOf('elan/'))); }
  }
}
console.log('fichiers mis à jour:', changed);
