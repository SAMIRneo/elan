#!/usr/bin/env node
/* Générateur de licence Élan — 100 % local, aucune API externe.
   Usage : node tools/make-license.js <depart|pro|elite> <email> [jours] [--annual|--sub ID]
   Produit : elan-license-<email>-<plan>.json (à envoyer à l'utilisateur).
   La clé privée tools/license-private.txt ne doit JAMAIS être partagée ni commitée.
   En production : remplacer ce fichier par un secret de worker (webhooks Shopify). */
const { webcrypto } = require('crypto');
const fs = require('fs');
const path = require('path');

const CAPS = {
  depart: {routines:-1,analytics:'base',coach:false,exportEnc:false,themes:false,courses:'core',period:false,support:false},
  pro:    {routines:-1,analytics:'full',coach:true,exportEnc:true,themes:true,courses:'core',period:true,support:false},
  elite:  {routines:-1,analytics:'full',coach:true,exportEnc:true,themes:true,courses:'all',period:true,support:true}
};

(async () => {
  const args = process.argv.slice(2);
  const planArg = args[0];
  const plan = planArg === 'lifetime' ? 'elite' : planArg;
  const email = args[1];
  const days = Number(args[2]) || 0;
  const annual = args.includes('--annual');
  const subIdx = args.indexOf('--sub');
  const sub = subIdx >= 0 ? (args[subIdx + 1] || '') : '';
  if (!['depart','pro','elite'].includes(plan) || !email || !email.includes('@')) {
    console.error('Usage: node tools/make-license.js <depart|pro|elite> <email> [jours] [--annual|--sub ID]');
    process.exit(1);
  }
  if (annual && !sub) {
    console.error('--annual exige un identifiant d\'abonnement Shopify : --sub <id>');
    process.exit(1);
  }
  const dir = __dirname;
  const privB64 = fs.readFileSync(path.join(dir, 'license-private.txt'), 'utf8').trim();
  const key = await webcrypto.subtle.importKey(
    'pkcs8', Buffer.from(privB64, 'base64'), { name: 'Ed25519' }, false, ['sign']
  );
  const iat = new Date().toISOString();
  const term = annual ? 'annual' : 'monthly';
  const duration = annual ? 370 : (days || 35);
  const payload = {
    v: 2,
    kid: '2026-11',
    plan,
    email: String(email).slice(0, 120),
    caps: CAPS[plan],
    sub,
    term,
    status: 'active',
    iat,
    exp: new Date(Date.now() + duration * 86400000).toISOString(),
    graceUntil: ''
  };
  const data = new TextEncoder().encode(JSON.stringify(payload));
  const sig = Buffer.from(await webcrypto.subtle.sign('Ed25519', key, data)).toString('base64');
  const out = { app: 'elan', payload, sig };
  const safeEmail = String(email).replace(/[^a-z0-9@._-]/gi, '_');
  const file = path.join(dir, '..', `elan-license-${safeEmail}-${plan}.json`);
  fs.writeFileSync(file, JSON.stringify(out, null, 2), 'utf8');
  console.log('Licence créée :', path.basename(file));
  console.log('Plan :', plan, '| Durée :', duration, 'j | Expire :', payload.exp);
})().catch(e => { console.error('Erreur :', e.message); process.exit(1); });
