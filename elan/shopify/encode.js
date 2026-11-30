const fs = require('fs');
const base = 'C:/Users/samir/Desktop/ilane bis/elan/shopify';
const src = base + '/olympus-section.html';
const dest = base + '/theme/templates/index.liquid';
let s = fs.readFileSync(src, 'utf8');
s = s.replace(/[^\x00-\x7F]/g, ch => '&#' + ch.codePointAt(0) + ';');
fs.writeFileSync(dest, s, 'utf8');
console.log('sample:', s.slice(s.indexOf('<h1>'), s.indexOf('<h1>') + 80));
console.log('non-ascii left:', (s.match(/[^\x00-\x7F]/g) || []).length);
