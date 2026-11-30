# Worker de facturation Élan — achat unique

Shopify → **une licence Élan v2 signée Ed25519** (à vie, `term:'lifetime'`, sans `exp`) + **un e-mail de confirmation**.
Le Worker tourne sur Cloudflare Workers (gratuit). **Aucune donnée d'entraînement ni de carte bancaire ne transite ici** : l'app Élan reste locale et vérifie la licence hors-ligne (`../js/12-license.js`).

- Boutique : `elan-fr.myshopify.com`
- 3 produits en achat unique : Départ 9,90 € (ID `11857336074581`), Progression 19,90 € (`11857336107349`), Transformation 39,90 € (`11857336140117`)
- Version du Worker : `2.0.0` — `GET /health` → `{ok:true, mode:'achat-unique', version:'2.0.0'}`

## Pourquoi Resend

Resend est déjà utilisé dans le projet et son API est minimale (un `POST /emails` avec `html`, `text` et `attachments`). Surtout, il impose un **domaine d'envoi vérifié** avec **SPF, DKIM et DMARC** et conserve l'historique des envois : c'est ce qui détermine si la licence arrive en boîte de réception ou en indésirables. Le Worker envoie simultanément une version HTML responsive et une version **texte brut** (`text:`), et joint la licence en pièce jointe `.json`.

## Flux complet

1. Le client paie un produit « Élan … — Achat unique » (paiement unique, aucun abonnement).
2. Shopify appelle `POST /webhook/shopify` avec le topic `orders/paid`. Le Worker :
   - vérifie le **HMAC SHA-256** du header `x-shopify-hmac-sha256` avec `SHOPIFY_WEBHOOK_SECRET` (signature invalide → 401) ;
   - applique un **rate limit** KV par IP (60 req/min ; le trafic Shopify authentifié n'est jamais bloqué) ;
   - mappe le `product_id` vers une formule via **`plans.json`** ;
   - réserve la commande dans le KV `ORDERS` sous `order:<orderId>:paid` avec `{plan,email,issuedAt,emailSent,...}` : **un même webhook reçu deux fois ne produit qu'une licence et qu'un e-mail** (réservation conditionnelle `onlyIfNew` + relecture) ;
   - signe une licence v2 `lifetime` (caps cohérents avec `12-license.js`), l'envoie par e-mail avec 3 tentatives et backoff.
3. Le client importe le fichier `.json` joint dans Élan : **Profil → Licence → Importer le fichier**. La vérification Ed25519 se fait hors-ligne.
4. En cas d'annulation ou de remboursement, Shopify appelle `orders/cancelled` ou `refunds/create` : le Worker délivre une licence `status:'canceled'` avec `graceUntil` = **5 jours**, envoie le fichier de révocation, journalise la révocation dans le KV `ORDERS` (et dans `DENYLIST` si activé). **Aucune donnée locale de l'app n'est supprimée** : seules les séances et notes de l'utilisateur restent sur son appareil.
5. Si l'e-mail a échoué, la commande reste marquée `emailSent:false` : un webhook Shopify rejoué ou `POST /retry/:orderId` renvoie **la même licence** (même `iat` → signature Ed25519 identique), sans nouvelle émission.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.js` | Worker : routage, HMAC, idempotence, licence, retry, rate limit, logs |
| `plans.json` | **Configuration centralisée** : produits → formule, liste exacte des 9 cours (3 / 6 / 9), prix, titres, capacités |
| `email-template.js` | E-mails HTML responsive + texte brut (confirmation et annulation) |
| `wrangler.toml.example` | Bindings KV, variables, secrets attendus |
| `.env.example` | Modèle pour `.dev.vars` en local |
| `.gitignore` | Exclut `.env`, `.dev.vars`, `wrangler.toml` du dépôt |

Modifier une formule, un titre de cours ou un produit ? Éditez **uniquement `plans.json`**, puis redéployez. Aucune modification de code n'est nécessaire.

## Déploiement

```powershell
cd elan/worker
cp wrangler.toml.example wrangler.toml
# Remplacer les 3 IDs de namespace KV (ORDERS, RATE ; DENYLIST facultatif)
wrangler secret put SHOPIFY_WEBHOOK_SECRET
wrangler secret put LICENSE_PRIVATE_KEY   # contenu base64 de ../tools/license-private.txt
wrangler secret put RESEND_API_KEY
wrangler deploy
```

`npm install -g wrangler` si besoin. Vérifier : `GET https://elan-billing.<compte>.workers.dev/health`.

### Webhooks Shopify

**Paramètres → Notifications → Webhooks → Ajouter un webhook** — format **JSON**, URL `https://elan-billing.<compte>.workers.dev/webhook/shopify`, et **le même secret** pour les trois :

| Événement | Effet |
|---|---|
| `orders/paid` | Émet la licence et envoie l'e-mail (idempotent) |
| `orders/cancelled` | Licence `canceled`, grâce de 5 jours, révocation journalisée |
| `refunds/create` | Idem, l'order ID est lu dans `order_id` |

Le topic est lu dans `x-shopify-topic`. Les autres topics sont ignorés (200) et journalisés.

### Domaine d'envoi et délivrabilité (Resend)

1. Dans Resend → **Domains**, ajouter le domaine utilisé dans `FROM_EMAIL` (ex. `TON-DOMAINE.fr`).
2. Publier les enregistrements DNS indiqués par Resend : **SPF** (`TXT`), **DKIM** (`CNAME`, souvent deux enregistrements) et **DMARC** (`TXT`).
3. Cliquer sur **Verify** et attendre le statut *Verified* avant le premier envoi réel.
4. Garder `FROM_EMAIL` exactement égal à une identité vérifiée (ex. `Élan <contact@TON-DOMAINE.fr>`). Un domaine non vérifié fait partir les e-mails en indésirables et le Worker journalise `email_failed / missing_from`.

## Test local avec `wrangler dev`

```powershell
cd elan/worker
cp .env.example .dev.vars
# Renseigner .dev.vars (secrets locaux) et wrangler.toml (KV locaux)
wrangler dev
```

`wrangler dev` lit `.dev.vars`, pas `.env`. Pour tester un webhook, calculer la signature HMAC-SHA256 du **corps brut** en base64, puis :

```powershell
$body = '{"id":123456789,"email":"test@example.com","created_at":"2026-11-30T10:00:00Z","order_number":"#1001","total_price":"9.90","currency":"EUR","line_items":[{"product_id":11857336074581}]}'
$key = [Text.Encoding]::UTF8.GetBytes('secret_de_test')
$hmac = [Security.Cryptography.HMACSHA256]::new($key)
$sig = [Convert]::ToBase64String($hmac.ComputeHash([Text.Encoding]::UTF8.GetBytes($body)))
curl.exe -X POST http://127.0.0.1:8787/webhook/shopify -H "content-type: application/json" -H "x-shopify-topic: orders/paid" -H "x-shopify-hmac-sha256: $sig" -d $body
```

Attendu : `license_issued`, `email_sent`, puis un second envoi identique → `duplicate / already_sent` et **aucun nouvel e-mail**.
Rejouer l'e-mail sans réémettre de licence :

```powershell
$body = '{"orderId":"123456789"}'
$sig = [Convert]::ToBase64String([Security.Cryptography.HMACSHA256]::new([Text.Encoding]::UTF8.GetBytes('secret_de_test')).ComputeHash([Text.Encoding]::UTF8.GetBytes($body)))
curl.exe -X POST http://127.0.0.1:8787/retry/123456789 -H "content-type: application/json" -H "x-shopify-hmac-sha256: $sig" -d $body
```

## Sécurité

- **Aucun secret dans le code ni dans le dépôt** : `env` uniquement (`wrangler secret put` / `.dev.vars`, tous deux exclus par `.gitignore`). Les IDs de namespace KV ne sont pas des secrets.
- HMAC SHA-256 vérifié sur **tous** les endpoints sensibles (`/webhook/shopify`, `/retry/:orderId`) ; signature mal formée ou absente → 401. L'ancien endpoint `/issue` (qui permettait de forger une licence avec le secret du webhook) est désactivé : la réémission passe uniquement par `/retry/:orderId`, qui relit la commande réellement payée dans KV.
- ASA : `plans.json`, emails, topics, montants, IDs et corps JSON sont validés et nettoyés ; taille des corps limitée (1 Mo / 16 Ko) ; `JSON.parse` toujours encadré ; `Content-Type: nosniff`, `Cache-Control: no-store`.
- Journalisation structurée (`niveau`, `event`, `orderId`, `plan`, `result`) avec **liste blanche de champs** : ni e-mail complet, ni IBAN, ni donnée de carte, ni stack trace. Événements : `webhook_received`, `signature_invalid`, `ignored`, `duplicate`, `license_issued`, `license_canceled`, `email_sent`, `email_failed`, `revocation_logged`, `rate_limited`, `error`.
- Rate limiting KV par IP (60/min) sur `/webhook/shopify` et `/retry` ; Shopify authentifié bypassé, binding KV absent → fail-open.
- Idempotence : clé `order:<id>:paid`, réservation d'envoi `emailSent:'sending'` + relecture avant envoi, puis `emailSent:true`. Cloudflare KV ne garantissant pas une écriture conditionnelle atomique, un webhook concurrent très rare peut encore provoquer un doublon ; dans ce cas Shopify réessaie et le contrôle `emailSent === true` bloque le second envoi.
- Idempotence et révocation sans jamais effacer les données locales de l'application.
- Rotation possible via `kid = 2026-11` (à incrémenter côté Worker et côté app si la clé change).

## Ce que l'utilisateur doit fournir

1. Les **IDs des namespaces KV** Cloudflare (`ORDERS`, `RATE`, et optionally `DENYLIST`) dans `wrangler.toml`.
2. Les 3 secrets : `SHOPIFY_WEBHOOK_SECRET`, `LICENSE_PRIVATE_KEY` (base64 de `../tools/license-private.txt`), `RESEND_API_KEY`.
3. Un **domaine vérifié Resend** avec SPF/DKIM/DMARC publiés, et la valeur exacte de `FROM_EMAIL`.
4. La création des **3 webhooks Shopify** avec le même secret.
5. Vérification que `APP_URL` pointe bien vers `https://samirneo.github.io/elan/`.
6. Un achat test (ou un webhook signé en local) pour valider réception, import de la licence et absence de doublon.

Rien n'a été publié : seul le dossier `elan/worker` a été modifié.
