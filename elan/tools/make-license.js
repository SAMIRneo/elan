#!/usr/bin/env node
/* Générateur de licence Élan — 100 % local, aucune API externe.
   Usage : node tools/make-license.js <pro|lifetime> <email> [jours]
   Produit : elan-license-<email>.json  (à envoyer à l'utilisateur).
   La clé privée tools/license-private.txt ne doit JAMAIS être partagée ni commitée. */
const { webcrypto } = require('crypto');
const fs = require('fs');
const path = require('path');

(async () => {
  const [plan, email, days] = process.argv.slice(2);
  if (!['pro', 'lifetime'].includes(plan) || !email || !email.includes('@')) {
    console.error('Usage: node tools/make-license.js <pro|lifetime> <email> [jours]');
    process.exit(1);
  }
  const dir = __dirname;
  const privB64 = fs.readFileSync(path.join(dir, 'license-private.txt'), 'utf8').trim();
  const key = await webcrypto.subtle.importKey(
    'pkcs8', Buffer.from(privB64, 'base64'), { name: 'Ed25519' }, false, ['sign']
  );
  const payload = {
    v: 1,
    plan,
    email: String(email).slice(0, 120),
    iat: new Date().toISOString(),
    exp: plan === 'lifetime' ? null : new Date(Date.now() + (Number(days) || 365) * 86400000).toISOString()
  };
  const data = new TextEncoder().encode(JSON.stringify(payload));
  const sig = Buffer.from(await webcrypto.subtle.sign('Ed25519', key, data)).toString('base64');
  const out = { app: 'elan', payload, sig };
  const file = path.join(dir, '..', `elan-license-${String(email).replace(/[^a-z0-9@._-]/gi, '_')}.json`);
  fs.writeFileSync(file, JSON.stringify(out, null, 2), 'utf8');
  console.log('Licence créée :', path.basename(file));
  console.log('Plan :', plan, '| Expire :', payload.exp || 'jamais');
})().catch(e => { console.error('Erreur :', e.message); process.exit(1); });
