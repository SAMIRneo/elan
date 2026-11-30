const fs = require('fs');
const src = 'C:/Users/samir/Desktop/ilane bis/elan/assets/academy/fr.json';
const out = 'C:/Users/samir/Desktop/ilane bis/elan/shopify/cours.html';
const data = JSON.parse(fs.readFileSync(src, 'utf8'));
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let body = '';
let n = 0;
for (const c of data.courses) {
  body += `<section class="course"><h2>${esc(c.ic)} ${esc(c.titre)} <small>${c.lessons.length} leçons · ${esc(c.desc)}</small></h2>`;
  for (const l of c.lessons) {
    n++;
    const blocks = (l.blocs || []).map(b => `<div class="block"><b>${esc(b.t)}</b><p>${esc(b.text)}</p></div>`).join('');
    const quiz = (l.quiz || []).map((q, i) => `<div class="quiz"><b>Quiz ${i + 1} — ${esc(q.q)}</b><ul>${q.choices.map((ch, j) => `<li${j === q.answer ? ' class="ok"' : ''}>${esc(ch)}${j === q.answer ? ' ✓ bonne réponse' : ''}</li>`).join('')}</ul><p class="why">${esc(q.why)}</p></div>`).join('');
    body += `<article class="lesson"><div class="head"><span class="num">${n}</span><h3>${esc(l.titre)}</h3><span class="meta">${l.duree} min · ${esc(l.format)} · ${esc(l.plan)}</span></div>${blocks}${quiz}</article>`;
  }
  body += '</section>';
}
const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Élan — Les 30 leçons</title><style>
body{margin:0;background:#0b0c10;color:#e9e6df;font-family:'Segoe UI',Arial,sans-serif;line-height:1.6}
header{padding:36px 24px;text-align:center;background:linear-gradient(180deg,#151210,#0b0c10);border-bottom:1px solid #c9a45a}
h1{font-family:Georgia,serif;color:#f3d99b;margin:0;font-size:38px}header p{color:#b9b6b0;max-width:640px;margin:10px auto 0}
.wrap{max-width:960px;margin:0 auto;padding:28px 20px 80px}
.course{margin:38px 0}.course>h2{font-family:Georgia,serif;color:#f6e6bd;border-bottom:1px solid #c9a45a;padding-bottom:10px}.course>h2 small{display:block;font:12px 'Segoe UI',sans-serif;color:#a9a49b;margin-top:4px}
.lesson{background:#14171c;border:1px solid rgba(201,164,90,.35);border-left:3px solid #c9a45a;padding:18px 22px;margin:14px 0;border-radius:3px}
.head{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.num{width:30px;height:30px;display:grid;place-items:center;background:#c9a45a;color:#1a1206;font-weight:700;border-radius:50%}
h3{margin:0;color:#fff6e2;font-size:18px;flex:1}.meta{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#a9a49b}
.block{margin:12px 0 0 42px}.block b{color:#f3d99b}.block p{margin:4px 0 0;color:#d3d1cd;font-size:14px}
.quiz{margin:14px 0 0 42px;background:#0e1014;padding:12px 16px;border:1px solid rgba(201,164,90,.25)}.quiz b{color:#f3d99b;font-size:13px}.quiz ul{margin:8px 0;padding-left:20px}.quiz li{font-size:13px}.quiz li.ok{color:#9fe08a}.why{font-size:12px;color:#a9a49b;margin:6px 0 0}
</style></head><body><header><h1>ÉLAN — L'académie</h1><p>${n} leçons, 3 parcours. Contenu réel extrait de <code>assets/academy/fr.json</code>.</p></header><div class="wrap">${body}</div></body></html>`;
fs.writeFileSync(out, html, 'utf8');
console.log('wrote', out, 'lessons:', n, 'bytes:', Buffer.byteLength(html));
