const fs = require('fs');
const base = 'C:/Users/samir/Desktop/ilane bis/elan/';
const jsonPath = base + 'assets/academy/fr.json';
const jsPath = base + 'js/15-academy.js';
const swPath = base + 'sw.js';

const pack = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const min = JSON.stringify(pack);

let js = fs.readFileSync(jsPath, 'utf8');
const before = js;
js = js.replace(/^let PACK = .*;$/m, 'let PACK = ' + min + ';');
if (js === before) throw new Error('PACK non remplacé');
if (js.includes('obj.courses.length!==3')) {
  js = js.replace(
    'if(!obj||obj.schema!==1||!Array.isArray(obj.courses)||obj.courses.length!==3)return false;',
    'if(!obj||obj.schema!==1||!Array.isArray(obj.courses)||obj.courses.length<1||obj.courses.length>30)return false;'
  );
}
if (js.includes('if(!c||!/^[a-z0-9-]+$/.test(c.id)||!Array.isArray(c.lessons))return false;')) {
  js = js.replace(
    'if(!c||!/^[a-z0-9-]+$/.test(c.id)||!Array.isArray(c.lessons))return false;',
    'if(!c||!/^[a-z0-9-]+$/.test(c.id)||!(c.plan in RANK)||!Array.isArray(c.lessons))return false;'
  );
}
fs.writeFileSync(jsPath, js, 'utf8');

let sw = fs.readFileSync(swPath, 'utf8');
sw = sw.replace(/elan-v\d+/, 'elan-v78');
fs.writeFileSync(swPath, sw, 'utf8');

const check = fs.readFileSync(jsPath, 'utf8');
console.log('cours embarqués:', pack.courses.length, '| version:', pack.version);
console.log('validator 9 cours:', check.includes('obj.courses.length<1'), '| plan cours validé:', check.includes('c.plan in RANK'));
console.log('SW cache:', (sw.match(/elan-v\d+/) || [''])[0]);
console.log('taille JS:', Buffer.byteLength(check), 'o');
