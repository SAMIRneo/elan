/* Élan — Worker de facturation (Cloudflare Workers), achat unique Shopify.
   Un webhook orders/paid signé -> UNE licence Élan v2 (Ed25519, term:'lifetime',
   sans exp) et UN e-mail Resend. Idempotence via le KV ORDERS.
   Annulation / remboursement -> licence status:'canceled' avec graceUntil (5 j),
   journalisation de la révocation. Aucune donnée d'entraînement ni de carte
   ne transite ici : l'app Élan reste locale et vérifie la licence hors-ligne
   (js/12-license.js accepte v2 + term:'lifetime' sans exp).

   Secrets (wrangler secret put ...) :
     SHOPIFY_WEBHOOK_SECRET  secret partagé des webhooks Shopify
     LICENSE_PRIVATE_KEY     clé PKCS8 Ed25519 en base64 (tools/license-private.txt)
     RESEND_API_KEY          clé API Resend (domaine vérifié)
   Variables (wrangler.toml) : FROM_EMAIL, APP_URL, PLAN_MAP (compatibilité).
   Données de configuration : plans.json (produits -> formule, cours inclus, caps).
*/

import PLANS_CONFIG from './plans.json';
import { renderPurchaseEmail, renderCancellationEmail } from './email-template.js';

const VERSION = '2.0.0';
const KID = '2026-11';
const GRACE_DAYS = 5;
const MAX_WEBHOOK_BODY = 1_000_000;
const MAX_SMALL_BODY = 16_384;
const RATE_LIMIT_PER_MIN = 60;
const TOPICS = new Set(['orders/paid', 'orders/cancelled', 'refunds/create']);
const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;
/* Liste blanche des champs journalisés : aucun e-mail, IBAN ou donnée de carte
   ne peut atteindre les logs, même par erreur. */
const LOG_FIELDS = ['orderId', 'plan', 'result', 'reason', 'topic', 'status', 'attempt', 'count', 'scope'];
const ERROR_NAMES = new Set(['Error', 'TypeError', 'SyntaxError', 'RangeError', 'ConfigError']);
const DEFAULT_APP_URL = 'https://samirneo.github.io/elan/';

/* ---------- Configuration (plans.json, modifiable sans toucher au code) ---------- */

function normalizeConfig(src) {
  const plans = {};
  for (const [id, raw] of Object.entries((src && src.plans) || {})) {
    if (!raw || typeof raw !== 'object') continue;
    plans[id] = Object.freeze({
      name: String(raw.name || id).slice(0, 60),
      productName: String(raw.productName || raw.name || id).slice(0, 120),
      price: String(raw.price || '').slice(0, 40),
      courses: Object.freeze((Array.isArray(raw.courses) ? raw.courses : []).filter(c => c && typeof c.id === 'string').map(c => Object.freeze({
        id: String(c.id).slice(0, 80),
        title: String(c.title || c.id).slice(0, 160),
        domain: String(c.domain || '').slice(0, 40),
        level: String(c.level || '').slice(0, 40)
      }))),
      caps: Object.freeze(raw.caps && typeof raw.caps === 'object' ? raw.caps : {})
    });
  }
  const products = {};
  for (const [key, plan] of Object.entries((src && src.products) || {})) {
    if (plans[plan]) products[String(key)] = plan;
  }
  return Object.freeze({
    version: String((src && src.version) || VERSION),
    plans: Object.freeze(plans),
    products: Object.freeze(products)
  });
}

const CONFIG = normalizeConfig(PLANS_CONFIG);
const envMaps = new WeakMap();

function productMap(env) {
  if (envMaps.has(env)) return envMaps.get(env);
  const map = { ...CONFIG.products };
  /* PLAN_MAP historique conservé pour compatibilité (gid -> plan). */
  try {
    const extra = JSON.parse(env.PLAN_MAP || '{}');
    if (extra && typeof extra === 'object' && !Array.isArray(extra)) {
      for (const [key, value] of Object.entries(extra)) {
        if (CONFIG.plans[value]) map[String(key)] = value;
      }
    }
  } catch { /* variable absente ou invalide : plans.json fait foi */ }
  const frozen = Object.freeze(map);
  envMaps.set(env, frozen);
  return frozen;
}

/* ---------- Utilitaires ---------- */

const nowIso = () => new Date().toISOString();

function isoOrNow(value) {
  const s = String(value || '');
  const t = Date.parse(s);
  return /^\d{4}-\d{2}-\d{2}T/.test(s) && Number.isFinite(t) ? new Date(t).toISOString() : nowIso();
}

function addDays(iso, days) {
  return new Date(Date.parse(isoOrNow(iso)) + days * 86_400_000).toISOString();
}

function formatDate(value) {
  const t = Date.parse(String(value || ''));
  if (!Number.isFinite(t)) return nowIso().slice(0, 10);
  try {
    return new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(t));
  } catch { return new Date(t).toISOString().slice(0, 10); }
}

function sanitizeOrderId(value) {
  return String(value ?? '').replace(/[^0-9]/g, '').slice(0, 20);
}

function sanitizeSub(value) {
  return String(value ?? '').replace(/[^0-9A-Za-z:_-]/g, '').slice(0, 120);
}

function sanitizeOrderNumber(value) {
  return String(value ?? '').replace(/[^0-9A-Za-z#-]/g, '').slice(0, 40);
}

function sanitizeEmail(value) {
  const s = String(value ?? '').trim().slice(0, 160);
  return EMAIL_RE.test(s) ? s : '';
}

function safeErrorType(err) {
  return ERROR_NAMES.has(err && err.name) ? err.name : 'Error';
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff'
    }
  });
}

const ignored = () => json({ ok: true, ignored: true });

function log(level, event, fields = {}) {
  const out = { ts: nowIso(), service: 'elan-billing', level, event };
  for (const key of LOG_FIELDS) {
    const value = fields[key];
    if (value === undefined || value === null) continue;
    if (typeof value === 'number' && Number.isFinite(value)) out[key] = value;
    else if (typeof value === 'string') out[key] = value.replace(/\s+/g, ' ').slice(0, 64);
  }
  if (out.plan && !CONFIG.plans[out.plan]) out.plan = 'unknown';
  const line = JSON.stringify(out);
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}

/* ---------- Sécurité ---------- */

function b64ToBytes(value) {
  let s = String(value || '').trim().replace(/-/g, '+').replace(/_/g, '/').replace(/\s+/g, '');
  if (!s || s.length % 4 === 1 || !/^[A-Za-z0-9+/]*={0,2}$/.test(s)) return null;
  try { return Uint8Array.from(atob(s), c => c.charCodeAt(0)); } catch { return null; }
}

function toBase64(value) {
  /* crypto.subtle.sign() renvoie un ArrayBuffer (pas une chaîne) : ne jamais
     le convertir en chaîne, sinon on signe "[object ArrayBuffer]". */
  const bytes = typeof value === 'string'
    ? new TextEncoder().encode(value)
    : value instanceof Uint8Array ? value : new Uint8Array(value);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

async function verifyHmac(env, body, signature) {
  const secret = env.SHOPIFY_WEBHOOK_SECRET;
  const sig = b64ToBytes(signature);
  if (!secret || !sig || sig.length !== 32) return false;
  try {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    return await crypto.subtle.verify('HMAC', key, sig, new TextEncoder().encode(body));
  } catch { return false; }
}

function clientIp(request) {
  const direct = request.headers.get('cf-connecting-ip');
  const forwarded = (request.headers.get('x-forwarded-for') || '').split(',')[0];
  return String(direct || forwarded || '').replace(/[^0-9a-fA-F.:]/g, '').slice(0, 45) || 'unknown';
}

/* Compteur KV par IP et par minute. Le trafic Shopify authentifié n'est jamais
   rejeté (HMAC valide) : la limite ne frappe que les appels non authentifiés. */
async function rateLimit(env, request, scope) {
  if (!env.RATE) return { blocked: false, count: 0, enabled: false };
  const bucket = Math.floor(Date.now() / 60_000);
  const key = `rate:${scope}:${clientIp(request)}:${bucket}`;
  try {
    const previous = await env.RATE.get(key);
    const count = (parseInt(previous || '0', 10) || 0) + 1;
    await env.RATE.put(key, String(count), { expirationTtl: 120 });
    return { blocked: count > RATE_LIMIT_PER_MIN, count, enabled: true };
  } catch {
    return { blocked: false, count: 0, enabled: false }; /* fail-open : jamais bloquer Shopify */
  }
}

/* ---------- KV ---------- */

async function readJson(kv, key) {
  if (!kv) return null;
  try {
    const raw = await kv.get(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch { return null; }
}

async function putJson(kv, key, value, options) {
  try {
    /* onlyIfNew (KV conditionnel) empêche deux webhooks concurrents de
       réserver la même commande. Ignoré sans effet sur les anciennes versions. */
    await kv.put(key, JSON.stringify(value), options);
    return true;
  } catch (err) {
    log('error', 'error', { result: 'kv_write_failed', reason: safeErrorType(err) });
    return false;
  }
}

/* ---------- Licence ---------- */

async function issueLicense(env, { plan, email, sub, iat, status = 'active', graceUntil }) {
  if (!CONFIG.plans[plan]) throw new Error('plan inconnu');
  if (!env.LICENSE_PRIVATE_KEY) throw new Error('clé privée absente');
  const keyBytes = b64ToBytes(env.LICENSE_PRIVATE_KEY);
  if (!keyBytes || keyBytes.length !== 48) throw new Error('clé privée invalide');

  const payload = {
    v: 2,
    kid: KID,
    plan,
    email: String(email || '').slice(0, 120),
    caps: CONFIG.plans[plan].caps,
    sub: String(sub || '').slice(0, 120),
    term: 'lifetime',
    status,
    iat: isoOrNow(iat)
  };
  /* Achat unique : jamais de champ exp pour une licence active.
     Une révocation ajoute graceUntil, accepté par 12-license.js (v2). */
  if (status !== 'active') payload.graceUntil = isoOrNow(graceUntil);

  const key = await crypto.subtle.importKey('pkcs8', keyBytes, { name: 'Ed25519' }, false, ['sign']);
  const sig = toBase64(await crypto.subtle.sign('Ed25519', key,
    new TextEncoder().encode(JSON.stringify(payload))));
  return { app: 'elan', payload, sig };
}

/* ---------- E-mail (Resend, 3 tentatives, backoff) ---------- */

function appUrl(env) {
  const value = String(env.APP_URL || '').trim();
  return /^https:\/\/[^\s]{4,300}$/.test(value) ? value : DEFAULT_APP_URL;
}

function fromAddress(env) {
  const value = String(env.FROM_EMAIL || '').trim();
  if (value.length > 160) return '';
  if (/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(value)) return value;
  if (/^[^<>]{1,80}<[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}>$/.test(value)) return value;
  return '';
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function sendWithRetry(env, message, meta) {
  if (!env.RESEND_API_KEY) {
    log('error', 'email_failed', { ...meta, result: 'missing_api_key' });
    return { sent: false, attempts: 0, status: 'config' };
  }
  if (!sanitizeEmail(message.to)) {
    log('error', 'email_failed', { ...meta, result: 'invalid_recipient' });
    return { sent: false, attempts: 0, status: 'config' };
  }
  const from = fromAddress(env);
  if (!from) {
    log('error', 'email_failed', { ...meta, result: 'missing_from' });
    return { sent: false, attempts: 0, status: 'config' };
  }

  const payload = { from, to: [message.to], subject: message.subject, html: message.html, text: message.text };
  if (Array.isArray(message.attachments)) payload.attachments = message.attachments;

  let status = 'network';
  let sent = false;
  let attempts = 0;
  for (let i = 0; i < 3; i += 1) {
    attempts = i + 1;
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          authorization: 'Bearer ' + env.RESEND_API_KEY,
          'content-type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      status = response.ok ? 'ok' : (Number.isInteger(response.status) ? String(response.status) : 'network');
      if (response.ok) { sent = true; break; }
      /* Le corps d'erreur peut contenir l'adresse : on le consomme sans le journaliser. */
      try { await response.arrayBuffer(); } catch { /* réponse vide */ }
    } catch { status = 'network'; }
    log('warn', 'email_failed', {
      ...meta,
      result: 'attempt_' + attempts,
      status: /^\d{3}$/.test(status) ? Number(status) : status.slice(0, 16)
    });
    if (i < 2) await sleep(i === 0 ? 250 : 750);
  }
  return { sent, attempts, status };
}

function licenseAttachment(license, plan, orderId) {
  return {
    filename: `licence-elan-${plan}-${orderId}.json`,
    content: toBase64(JSON.stringify(license)),
    type: 'application/json'
  };
}

function purchaseMessage(env, record, license) {
  const plan = CONFIG.plans[record.plan];
  const attachment = licenseAttachment(license, record.plan, record.sub);
  const rendered = renderPurchaseEmail({
    planName: plan.name,
    planFullName: plan.productName,
    courses: plan.courses,
    price: record.price || plan.price,
    date: formatDate(record.paidAt || record.issuedAt),
    orderId: record.sub,
    orderNumber: record.orderNumber || record.sub,
    appUrl: appUrl(env),
    licenseFilename: attachment.filename
  });
  return { to: record.email, subject: rendered.subject, html: rendered.html, text: rendered.text, attachments: [attachment] };
}

function cancellationMessage(env, record, license, graceUntil) {
  const plan = CONFIG.plans[record.plan];
  const attachment = licenseAttachment(license, record.plan, record.sub);
  const rendered = renderCancellationEmail({
    planName: plan.name,
    planFullName: plan.productName,
    graceDate: formatDate(graceUntil),
    orderId: record.sub,
    appUrl: appUrl(env),
    licenseFilename: attachment.filename
  });
  return { to: record.email, subject: rendered.subject, html: rendered.html, text: rendered.text, attachments: [attachment] };
}

/* ---------- Mapping produit -> plan ---------- */

function planFromPayload(data, map) {
  const buckets = [data.line_items, data.refund_line_items, data.fulfillment_line_items];
  for (const bucket of buckets) {
    if (!Array.isArray(bucket)) continue;
    for (const item of bucket) {
      if (!item || typeof item !== 'object') continue;
      const candidates = [item.product_id, item.product && item.product.id, item.gid,
        item.product && item.product.gid, item.variant_id];
      for (const candidate of candidates) {
        if (candidate === undefined || candidate === null) continue;
        const key = String(candidate);
        if (map[key] && CONFIG.plans[map[key]]) return map[key];
        if (/^\d+$/.test(key)) {
          const gid = `gid://shopify/Product/${key}`;
          if (map[gid] && CONFIG.plans[map[gid]]) return map[gid];
        }
      }
    }
  }
  return null;
}

function formatMoney(data, plan) {
  const money = (data && data.total_price_set && data.total_price_set.shop_money) || {};
  const amount = Number(money.amount !== undefined ? money.amount : data && data.total_price);
  const currency = String(money.currency_code || (data && data.currency) || 'EUR').toUpperCase();
  if (!Number.isFinite(amount) || amount <= 0) return plan.price;
  try {
    const code = /^[A-Z]{3}$/.test(currency) ? currency : 'EUR';
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: code }).format(amount);
  } catch { return `${amount.toFixed(2)} ${currency}`; }
}

/* ---------- Traitement orders/paid ---------- */

async function deliverPaid(env, record, isNew) {
  const plan = sanitizePlanId(record.plan);
  if (!plan) return json({ error: 'formule inconnue' }, 400);
  if (record.status === 'canceled' || record.status === 'refunded') {
    log('info', 'ignored', { orderId: record.sub, plan, result: 'order_canceled' });
    return json({ ok: true, ignored: true });
  }
  if (!env.LICENSE_PRIVATE_KEY) {
    log('error', 'error', { orderId: record.sub, plan, result: 'missing_private_key' });
    return json({ error: 'configuration serveur' }, 503);
  }

  let license;
  try {
    /* iat identique à la première émission : Ed25519 étant déterministe, un
       renvoi produit exactement la même licence (jamais une nouvelle). */
    license = await issueLicense(env, {
      plan, email: record.email, sub: record.sub, iat: record.issuedAt, status: 'active'
    });
  } catch (err) {
    log('error', 'error', { orderId: record.sub, plan, result: 'issue_failed', reason: safeErrorType(err) });
    return json({ error: 'impossible de signer la licence' }, 500);
  }
  if (isNew) log('info', 'license_issued', { orderId: record.sub, plan, result: 'lifetime' });

  const mail = await sendWithRetry(env, purchaseMessage(env, record, license), { orderId: record.sub, plan });
  log(mail.sent ? 'info' : 'error', mail.sent ? 'email_sent' : 'email_failed', {
    orderId: record.sub,
    plan,
    result: mail.sent ? 'sent' : 'all_attempts_failed',
    attempts: mail.attempts,
    status: mail.sent ? undefined : /^\d{3}$/.test(mail.status) ? Number(mail.status) : mail.status
  });

  /* Écriture finale non destructrice : préserve un statut de révocation
     éventuellement écrit entre-temps par orders/cancelled. */
  const latest = (await readJson(env.ORDERS, `order:${record.sub}:paid`)) || record;
  const finalRecord = { ...latest, emailSent: mail.sent };
  delete finalRecord.claimId;
  await putJson(env.ORDERS, `order:${record.sub}:paid`, finalRecord);
  return json({ ok: true, plan, issued: isNew, emailSent: mail.sent, lifetime: true });
}

function sanitizePlanId(value) {
  return CONFIG.plans[value] ? value : null;
}

async function handlePaid(env, data) {
  const orderId = sanitizeOrderId(data.id);
  if (!orderId) {
    log('info', 'ignored', { result: 'no_order_id' });
    return ignored();
  }
  const plan = planFromPayload(data, productMap(env));
  if (!plan) {
    log('info', 'ignored', { orderId, result: 'unknown_product' });
    return ignored();
  }
  if (!env.ORDERS) {
    log('error', 'error', { orderId, plan, result: 'missing_kv_ORDERS' });
    return json({ error: 'configuration serveur' }, 503);
  }

  const key = `order:${orderId}:paid`;
  const existing = await readJson(env.ORDERS, key);
  if (existing) {
    const existingPlan = sanitizePlanId(existing.plan) || plan;
    if (existing.emailSent === true) {
      log('info', 'duplicate', { orderId, plan: existingPlan, result: 'already_sent' });
      return json({ ok: true, duplicate: true });
    }
    log('info', 'duplicate', { orderId, plan: existingPlan, result: 'pending_email_resumed' });
    return deliverPaid(env, existing, false);
  }

  const claimId = crypto.randomUUID();
  const record = {
    plan,
    email: sanitizeEmail(data.email || (data.customer && data.customer.email)),
    sub: orderId,
    issuedAt: nowIso(),
    emailSent: false,
    status: 'active',
    paidAt: isoOrNow(data.created_at),
    orderNumber: sanitizeOrderNumber(data.order_number || data.name || orderId),
    price: formatMoney(data, CONFIG.plans[plan]),
    claimId
  };
  await putJson(env.ORDERS, key, record, { onlyIfNew: true });
  const current = await readJson(env.ORDERS, key);
  if (!current || current.claimId !== claimId) {
    log('info', 'duplicate', { orderId, plan, result: 'concurrent_claim' });
    return json({ ok: true, duplicate: true });
  }
  return deliverPaid(env, current, true);
}

/* ---------- Traitement orders/cancelled et refunds/create ---------- */

async function handleCancellation(env, data, status) {
  /* refunds/create : data.id est l'ID du remboursement, data.order_id est la commande. */
  const orderId = status === 'refunded'
    ? sanitizeOrderId(data.order_id || data.id)
    : sanitizeOrderId(data.id || data.order_id);
  if (!orderId) {
    log('info', 'ignored', { result: 'no_order_id' });
    return ignored();
  }
  if (!env.ORDERS) {
    log('error', 'error', { orderId, result: 'missing_kv_ORDERS' });
    return json({ error: 'configuration serveur' }, 503);
  }

  const cancelKey = `order:${orderId}:${status}`;
  const prior = await readJson(env.ORDERS, cancelKey);
  if (prior) {
    log('info', 'duplicate', { orderId, plan: sanitizePlanId(prior.plan) || undefined, result: 'already_' + status });
    return json({ ok: true, duplicate: true });
  }
  const paidKey = `order:${orderId}:paid`;
  const paid = await readJson(env.ORDERS, paidKey);
  const plan = sanitizePlanId(paid && paid.plan) || planFromPayload(data, productMap(env));
  if (!plan) {
    log('info', 'ignored', { orderId, result: 'unknown_plan' });
    return ignored();
  }

  const graceUntil = addDays(nowIso(), GRACE_DAYS);
  const cancelId = crypto.randomUUID();
  const cancelRecord = { orderId, plan, status, canceledAt: nowIso(), graceUntil, cancelId };
  await putJson(env.ORDERS, cancelKey, cancelRecord, { onlyIfNew: true });
  const current = await readJson(env.ORDERS, cancelKey);
  if (!current || current.cancelId !== cancelId) {
    log('info', 'duplicate', { orderId, plan, result: 'concurrent_' + status });
    return json({ ok: true, duplicate: true });
  }

  const updatedPaid = paid ? { ...paid, status, graceUntil } : null;
  if (updatedPaid) await putJson(env.ORDERS, paidKey, updatedPaid);

  if (env.DENYLIST) {
    try {
      await env.DENYLIST.put(String((paid && paid.sub) || orderId), `${status}:${graceUntil}`);
      log('info', 'revocation_logged', { orderId, plan, result: 'denylisted' });
    } catch (err) {
      log('error', 'error', { orderId, plan, result: 'denylist_failed', reason: safeErrorType(err) });
    }
  } else {
    log('info', 'revocation_logged', { orderId, plan, result: 'kv_ORDERS' });
  }

  const sub = String((paid && paid.sub) || orderId);
  if (paid && paid.email && env.LICENSE_PRIVATE_KEY) {
    let license;
    try {
      license = await issueLicense(env, {
        plan, email: paid.email, sub, iat: paid.issuedAt, status: 'canceled', graceUntil
      });
    } catch (err) {
      log('error', 'error', { orderId, plan, result: 'cancel_issue_failed', reason: safeErrorType(err) });
      return json({ ok: true, canceled: true, plan, graceUntil });
    }
    log('info', 'license_canceled', { orderId, plan, result: 'canceled_with_grace' });
    const mail = await sendWithRetry(env, cancellationMessage(env, paid, license, graceUntil), { orderId, plan });
    log(mail.sent ? 'info' : 'error', mail.sent ? 'email_sent' : 'email_failed', {
      orderId,
      plan,
      result: mail.sent ? 'cancellation_sent' : 'cancellation_failed',
      attempts: mail.attempts,
      status: mail.sent ? undefined : /^\d{3}$/.test(mail.status) ? Number(mail.status) : mail.status
    });
    const latest = (await readJson(env.ORDERS, paidKey)) || updatedPaid;
    await putJson(env.ORDERS, paidKey, { ...latest, cancelEmailSent: mail.sent });
  } else {
    log('info', 'revocation_logged', {
      orderId,
      plan,
      result: !paid ? 'no_paid_record' : (!paid.email ? 'missing_recipient' : 'missing_private_key')
    });
  }
  return json({ ok: true, canceled: true, plan, graceUntil });
}

/* ---------- Routes ---------- */

async function webhook(request, env) {
  const body = await request.text();
  if (body.length > MAX_WEBHOOK_BODY) {
    log('warn', 'ignored', { result: 'body_too_large' });
    return json({ error: 'requête trop volumineuse' }, 413);
  }
  const topicRaw = String(request.headers.get('x-shopify-topic') || '').toLowerCase();
  const topic = TOPICS.has(topicRaw) ? topicRaw : 'unknown';
  const rate = await rateLimit(env, request, 'webhook');
  log('info', 'webhook_received', { topic, result: 'received' });

  const hmacOk = await verifyHmac(env, body, request.headers.get('x-shopify-hmac-sha256'));
  if (!hmacOk) {
    log('warn', 'signature_invalid', { result: 'rejected' });
    if (rate.blocked) {
      log('warn', 'rate_limited', { scope: 'webhook', result: 'blocked_invalid_signature', count: rate.count });
      return json({ error: 'trop de requêtes' }, 429);
    }
    return json({ error: 'signature invalide' }, 401);
  }
  /* Shopify est authentifié : on ne le bloque jamais, même en cas de pic. */
  if (rate.blocked) log('info', 'rate_bypass', { result: 'authenticated_shopify', count: rate.count });

  let data;
  try { data = JSON.parse(body); } catch {
    log('warn', 'ignored', { topic, result: 'invalid_json' });
    return json({ error: 'JSON invalide' }, 400);
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    log('warn', 'ignored', { topic, result: 'invalid_payload' });
    return json({ error: 'JSON invalide' }, 400);
  }

  if (topic === 'orders/paid' || (topic === 'unknown' && Array.isArray(data.line_items) && data.id)) {
    return handlePaid(env, data);
  }
  if (topic === 'orders/cancelled' || topic === 'refunds/create' ||
      (topic === 'unknown' && (data.refund_line_items || data.status === 'cancelled'))) {
    return handleCancellation(env, data,
      topic === 'refunds/create' || (topic === 'unknown' && data.order_id) ? 'refunded' : 'canceled');
  }
  log('info', 'ignored', { topic, result: 'unsupported_topic' });
  return ignored();
}

async function readSmallBody(request) {
  const body = await request.text();
  if (body.length > MAX_SMALL_BODY) return null;
  let parsed = {};
  try { parsed = body ? JSON.parse(body) : {}; } catch { return null; }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  return { body, parsed };
}

async function manualIssue(request, env) {
  const rate = await rateLimit(env, request, 'issue');
  const raw = await request.text();
  if (raw.length > MAX_SMALL_BODY) return json({ error: 'requête trop volumineuse' }, 413);
  if (!await verifyHmac(env, raw, request.headers.get('x-shopify-hmac-sha256'))) {
    log('warn', 'signature_invalid', { result: 'rejected' });
    return json({ error: 'non autorisé' }, 401);
  }
  if (rate.blocked) {
    log('warn', 'rate_limited', { scope: 'issue', result: 'blocked', count: rate.count });
    return json({ error: 'trop de requêtes' }, 429);
  }
  let q;
  try { q = raw ? JSON.parse(raw) : {}; } catch { return json({ error: 'JSON invalide' }, 400); }
  if (!q || typeof q !== 'object' || Array.isArray(q)) return json({ error: 'JSON invalide' }, 400);
  const plan = sanitizePlanId(q.plan);
  const email = sanitizeEmail(q.email);
  const sub = sanitizeSub(q.sub);
  if (!plan || !email || !sub) {
    log('info', 'ignored', { result: 'invalid_issue_payload' });
    return json({ error: 'paramètres invalides' }, 400);
  }
  try {
    const license = await issueLicense(env, { plan, email, sub, iat: isoOrNow(q.iat || nowIso()) });
    log('info', 'license_issued', { orderId: sub, plan, result: 'manual' });
    return json(license);
  } catch (err) {
    log('error', 'error', { orderId: sub, plan, result: 'issue_failed', reason: safeErrorType(err) });
    return json({ error: 'impossible de signer la licence' }, 500);
  }
}

async function retryEmail(request, env, rawOrderId) {
  const rate = await rateLimit(env, request, 'retry');
  const parsedBody = await readSmallBody(request);
  if (!parsedBody) return json({ error: 'requête invalide' }, 400);
  if (!await verifyHmac(env, parsedBody.body, request.headers.get('x-shopify-hmac-sha256'))) {
    log('warn', 'signature_invalid', { result: 'rejected' });
    return json({ error: 'non autorisé' }, 401);
  }
  if (rate.blocked) {
    log('warn', 'rate_limited', { scope: 'retry', result: 'blocked', count: rate.count });
    return json({ error: 'trop de requêtes' }, 429);
  }
  const orderId = sanitizeOrderId(rawOrderId);
  const bodyOrderId = parsedBody.parsed.orderId === undefined ? null : sanitizeOrderId(parsedBody.parsed.orderId);
  if (!orderId || (bodyOrderId && bodyOrderId !== orderId)) {
    return json({ error: 'identifiant de commande invalide' }, 400);
  }
  if (!env.ORDERS) {
    log('error', 'error', { orderId, result: 'missing_kv_ORDERS' });
    return json({ error: 'configuration serveur' }, 503);
  }
  const key = `order:${orderId}:paid`;
  const record = await readJson(env.ORDERS, key);
  if (!record) {
    log('info', 'ignored', { orderId, result: 'order_not_found' });
    return json({ error: 'commande introuvable' }, 404);
  }
  const plan = sanitizePlanId(record.plan);
  if (!plan) return json({ error: 'formule inconnue' }, 400);
  const canceled = record.status === 'canceled' || record.status === 'refunded';
  const flag = canceled ? 'cancelEmailSent' : 'emailSent';
  if (record[flag] === true) {
    log('info', 'duplicate', { orderId, plan, result: 'email_already_sent' });
    return json({ ok: true, duplicate: true });
  }
  if (!env.LICENSE_PRIVATE_KEY) {
    log('error', 'error', { orderId, plan, result: 'missing_private_key' });
    return json({ error: 'configuration serveur' }, 503);
  }

  const graceUntil = canceled
    ? (record.graceUntil || addDays(record.issuedAt || nowIso(), GRACE_DAYS))
    : undefined;
  let license;
  try {
    /* Même iat, même charge utile : la licence est identique à l'originale.
       Aucun nouvel événement "license_issued" n'est journalisé ici. */
    license = await issueLicense(env, {
      plan,
      email: record.email,
      sub: record.sub || orderId,
      iat: record.issuedAt,
      status: canceled ? 'canceled' : 'active',
      graceUntil
    });
  } catch (err) {
    log('error', 'error', { orderId, plan, result: 'retry_issue_failed', reason: safeErrorType(err) });
    return json({ error: 'impossible de reconstruire la licence' }, 500);
  }
  const message = canceled
    ? cancellationMessage(env, record, license, graceUntil)
    : purchaseMessage(env, record, license);
  const mail = await sendWithRetry(env, message, { orderId, plan });
  const latest = (await readJson(env.ORDERS, key)) || record;
  await putJson(env.ORDERS, key, { ...latest, [flag]: mail.sent });
  log(mail.sent ? 'info' : 'error', mail.sent ? 'email_sent' : 'email_failed', {
    orderId,
    plan,
    result: mail.sent ? 'retry_sent' : 'retry_failed',
    attempts: mail.attempts,
    status: mail.sent ? undefined : /^\d{3}$/.test(mail.status) ? Number(mail.status) : mail.status
  });
  return json({ ok: mail.sent, retried: true, emailSent: mail.sent });
}

async function route(request, env) {
  const path = new URL(request.url).pathname.replace(/\/+$/, '') || '/';
  if (path === '/health' && request.method === 'GET') {
    return json({ ok: true, mode: 'achat-unique', version: VERSION });
  }
  if (path === '/webhook/shopify' && request.method === 'POST') return webhook(request, env);
  if (path === '/issue' && request.method === 'POST') return manualIssue(request, env);
  const match = path.match(/^\/retry\/([^/]+)$/);
  if (match && request.method === 'POST') {
    return retryEmail(request, env, decodeURIComponent(match[1]).slice(0, 40));
  }
  return json({ error: 'introuvable' }, 404);
}

export default {
  async fetch(request, env) {
    try {
      return await route(request, env);
    } catch (err) {
      /* Aucune stack trace ni message brut n'est exposé au client. */
      log('error', 'error', { result: 'internal', reason: safeErrorType(err) });
      return json({ error: 'erreur interne' }, 500);
    }
  }
};
