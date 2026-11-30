const fs = require('fs');
const p = 'C:/Users/samir/Desktop/ilane bis/elan/shopify/cours/';
const cours = ['nutrition-geste.html','nutrition-complete.html','nutrition-precision.html','muscu-geste.html','muscu-complete.html','muscu-precision.html','cardio-geste.html','cardio-complete.html','cardio-precision.html'];

// 1. Liens de retour sur toutes les pages de cours
for (const f of cours) {
  let t = fs.readFileSync(p + f, 'utf8');
  if (!t.includes('class="backnav"')) {
    const nav = '<nav class="backnav" style="max-width:960px;margin:22px auto 0;padding:0 22px;font-size:12px;color:#a9a49b"><a href="index.html" style="color:#d9b46a">← Catalogue des cours</a> · <a href="../../landing/index.html" style="color:#d9b46a">Présentation Élan</a></nav>\n';
    t = t.replace('<footer>', nav + '<footer>');
  }
  fs.writeFileSync(p + f, t, 'utf8');
}

const edits = {
  'nutrition-geste.html': [
    ['<a class="btn" href="https://aec1bs-2m.myshopify.com/products/elan-depart-achat-unique">Accéder avec Départ · 9,90 €</a>', '<a class="btn" href="https://aec1bs-2m.myshopify.com/products/elan-progression-achat-unique">Voir le cours complet · Progression 19,90 €</a>'],
    ['yogourt grec', 'yaourt grec']
  ],
  'nutrition-complete.html': [['Cette proportions', 'Ces proportions']],
  'nutrition-precision.html': [['que ton organisation peut rendre', 'que ton organisme peut rendre']],
  'muscu-geste.html': [['tu règles la note de récupération en une seule séance', 'tu notes ta récupération après la séance']],
  'cardio-geste.html': [['<summary>2. Que signifie « la durée avant la distance ?</summary>', '<summary>2. Que signifie « la durée avant la distance » ?</summary>']],
  'index.html': [['Bougir sans se compliquer', 'Bouger sans se compliquer'], ['4 chapitres · calculateur de zones', '5 chapitres · calculateur de zones']]
};

for (const [f, pairs] of Object.entries(edits)) {
  let t = fs.readFileSync(p + f, 'utf8');
  for (const [a, b] of pairs) {
    if (!t.includes(a)) console.log('INTROUVABLE', f, JSON.stringify(a).slice(0, 70));
    t = t.split(a).join(b);
  }
  fs.writeFileSync(p + f, t, 'utf8');
}
console.log('QA fixes appliqués');
