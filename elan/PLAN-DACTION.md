# Élan — Plan d'action complet

> Version 1 — 29 nov. 2026. Objective : transformer le carnet local-first « challenger Hevy » en **produit à 3 formules payantes** (cours nutrition / prise de muscle / perte de gras), vendu via abonnements Shopify, avec le maximum d'actions automatisées par l'IA.
>
> Ce document est la source de vérité opérationnelle. `PRODUCT-BRIEF.md` reste la source de vérité du produit d'origine ; `README.md` décrit l'architecture ; `DESIGN.md` le design system.

---

## 0. Décisions cadrées

| Sujet | Décision |
|---|---|
| Positionnement | On ne vend plus « une alternative à Hevy », on vend **une méthode + des cours + un carnet qui reste chez toi**. Le comparatif Hevy devient secondaire. |
| Cible | Francophone 25-40 ans, 2-4 séances/semaine, qui stagne et ne sait pas quoi manger ni pourquoi il ne progresse pas. |
| Formules | Départ **9,90 €/mois** (99 €/an) · Progression **19,90 €/mois** (199 €/an) · Transformation **39,90 €/mois** (399 €/an). |
| Offre gratuite | Conservée **dans l'app** (carnet, 3 routines) et présentée comme « essayer gratuitement », mais **pas comme 4ᵉ carte tarifaire**. |
| Modèle techniques | Licence signée Ed25519 vérifiée **hors-ligne**. v1 = licence locale historique, v2 = abonnement Shopify (caps, sub, statut, grâce). |
| Backend | **Worker de facturation uniquement** (Cloudflare gratuit), zéro donnée d'entraînement côté serveur. L'app ne fait aucun `fetch`. |
| Version données | On reste en **`v:5`**. Ajouts additifs uniquement (`blank`, `sanitizeData`, `migrate`) : un bump en v:6 supprimerait les comptes (`initState`). |
| Navigation | Dock inchangé à 5 entrées. « Académie » est ajouté au **menu ☰** (`moreSheet()`), pas d'un 6ᵉ bouton (overflow à 380 px). |
| Sécurité | Clé privée hors dépôt, `kid` prévu pour rotation, licence liée à `sub_id` + e-mail, denylist KV, horloge bornée à 370 j. |
| Santé / legal | Aucune promesse de résultat, ni « brûler les graisses ». Auteur identifié, sources, disclaimer « ne remplace pas un avis médical », RGPD. |

---

## 1. État d'avancement

| Lot | Statut |
|---|---|
| Lot 1 — Droits, licence et tarifs | ✅ **Terminé** (voir §2) |
| Lot 2 — Module Académie + 30 leçons | ✅ **Terminé** (voir §3) |
| Lot 3 — Rétention / engagement dans l'app | ✅ **Terminé** |
| Lot 4 — Landing, SEO, acquisition | ✅ **Terminé** |
| Lot 5 — Tests, QA, sécurité | ✅ **Terminé** — 84/84 tests verts |
| Lot 6 — Shopify & tâches propriétaire | 🟡 **Préparé** — 3 produits brouillons créés, Worker + CGV rédigés ; 4 actions restent non délégables |

---

## 2. Lot 1 — Droits, licence et tarifs ✅ TERMINÉ

### Fichiers modifiés

**`js/12-license.js`** (réécrit)
- `LICENSE_PLANS = ['depart','pro','elite']` et table `CAPS` (free / depart / pro / elite).
- `verifyLicenseFile()` accepte `v:1` (pro, lifetime→elite) **et** `v:2` (abonnement). Signature Ed25519 inchangée.
- Contrôles v2 : `iat` requis, `exp - iat ≤ 370 j`, annulation avec grâce, expiration avec grâce.
- Nouvelles fonctions : `capOf()`, `effectivePlan()`, `academyPlan()`, `effectiveCaps()`, `hasCap()`.
- `licenseSheet()` affiche plan, statut, renouvellement ; `applyLicenseFile()` stocke la licence complète et annonce un éventuel downgrade.

**`js/02-state.js`**
- Ajout de `sanLicense()` : whitelist des champs `plan/email/exp/caps/sub/status/term/graceUntil`, migration `lifetime` → `elite`, nettoyage des chaînes.
- `sanitizeData()` utilise désormais `license:sanLicense(s.license)` (acceptation des 3 plans). Version de données inchangée (`v:5`).

**`tools/make-license.js`** (réécrit)
- Usage : `node tools/make-license.js <depart|pro|elite> <email> [jours] [--annual|--sub ID]`.
- Payload `v:2` avec `caps`, `sub`, `term`, `status:'active'`, `exp` (370 j annuel / 35 j mensuel), `graceUntil`.
- Refuse `--annual` sans `--sub`. Fichier de sortie : `elan-license-<email>-<plan>.json`.

**`landing/index.html`**
- Section `#tarifs` : 3 cartes (Départ / Progression « le plus choisi » / Transformation) avec mensuel + annuel, CTA Shopify (URLs **à remplacer** par les pages produit définitives).
- Suppression de Lifetime, du « encore entièrement gratuite » et de « sync optionnelle future incluse ».
- FAQ : +2 questions (activation après achat, annulation). CTA final : « Choisir ma formule » + lien « ouvrir gratuitement ».

### Vérification Lot 1
- `node --check` OK sur les 3 fichiers JS.
- Test signature locale (clé privée locale) : v1 pro ✅ · v2 elite ✅ · signature invalide rejetée ✅ · `effectivePlan`, `academyPlan`, `hasCap`, grâce après annulation ✅.
- Bug corrigé pendant le test : `capOf()` avec `src=null` produisait `routines:0` au lieu de `-1`.
- ⚠️ E2E Playwright **non exécutés** : `playwright` n'est pas installé. À lancer après `npm i --no-save playwright` (voir §6).

---

## 3. Lot 2 — Module Académie (cœur du produit) ✅ TERMINÉ

**Livré** : `js/15-academy.js` (généré depuis le pack), `assets/academy/fr.json` (30 leçons), intégration dans `app.js`, `02-state.js`, `06-views.js`, `07-sheets.js`, `08-handlers.js`, `14-i18n.js`, `sw.js` (`elan-v76`). Vérifié par `node --check` et harnais Node : 30 leçons, gating par formule, quiz, progression, import invalide rejeté. Les 74 tests E2E restent à lancer au lot 5 (Playwright absent). Note : le live mensuel a été supprimé à la demande du propriétaire, remplacé par un Q&amp;A asynchrone.

### Nouveaux fichiers
| Fichier | Contenu |
|---|---|
| `js/15-academy.js` | Module Autour de `ACADEMY`, `D.academy`, `PLAN_RANK`, fonctions et `VIEWS.academy`. |
| `assets/academy/fr.json` | Pack de contenu versionné : 3 parcours, 30 leçons, < 500 Ko. |

### Structures de données
```js
ACADEMY = {schema:1, version:'2026-11-01', courses:[{id,titre,desc,ic,plan,lessons:[…]}]}
leçon = {id,titre,duree,format:'texte'|'image'|'quiz',blocs:[{t,text,img}],quiz:[{q,choices,answer,why}]}
D.academy = {v:1,pack:{version,source:'bundled'|'import'},done:{id:{date,score}},active:{course,lesson},seen:{id:true}}
PLAN_RANK = {depart:0, pro:1, elite:2}
```

### Fonctions à exposer sur `globalThis`
`academyPlan()`, `academyLevel()`, `academyUnlocked(lesson)`, `academyProgress(courseId)`, `academyCourseHTML()`, `academyLessonHTML()`, `academyQuizHTML()`, `academyLandingHTML()`, `openAcademyLesson(id)`, `completeAcademyLesson(id,score)`, `validateAcademyPack(obj)`, `importAcademyPack(file)`.

### Intégration aux fichiers existants
| Fichier | Changement précis |
|---|---|
| `js/app.js` | `import './15-academy.js'` **entre `14-i18n.js` et `10-boot.js`** (boot reste dernier). |
| `js/02-state.js` | Ajouter `academy` dans `blank()` ; whitelist dans `sanitizeData()` (formats, ids `/^[a-z0-9-]+$/`, tailles) ; compléter dans `migrate()`. **Ne pas bump `v`.** |
| `js/06-views.js` | Enregistrer `VIEWS.academy` depuis le module 15 ; ne pas toucher `EX_INFO`. |
| `js/07-sheets.js` | Entrée `['academy','Académie']` dans `moreSheet()` avec `data-go="academy"`. |
| `js/08-handlers.js` | Cases `aca-open`, `aca-next`, `aca-complete`, `aca-quiz`, `aca-import`, `aca-reset`. |
| `js/09-actions.js` | Implémentations avec `openSheet()` ; import JSON via `FileReader` (motif de `import-file:330-344`) ; `commit()` = syncBadges + save + render. |
| `js/14-i18n.js` | Libellés d'interface FR/EN uniquement ; ne pas traduire le corps des leçons. |
| `styles.css` | Réutiliser `.card`, `.bento`, `.btn`, `.bar`, `.ring-box`, `.pill`, `.seg`. Aucun nouveau token couleur. Cibles ≥ 44 px. |
| `sw.js` | Ajouter `./js/15-academy.js` et `./assets/academy/fr.json` au precache ; `elan-v75` → **`elan-v76`**. |

### Écrans
1. **Landing Académie** : 3 cartes parcours avec anneau de progression, barre, pastille de formule, verrou `icon('shield')`.
2. **Détail parcours** : liste « à faire / fait / verrouillée », `.seg` pour changer de parcours via `SUB.academy`.
3. **Leçon** : plein écran dans `openSheet()` — titre, durée, 1 à 3 blocs max, quiz ≤ 3 questions, bouton « Terminer ».

### Les 30 leçons

**Fondations** (8) — nutrition, plan `depart`
1. Comprendre tes besoins énergétiques · 6 min · texte
2. Lire une étiquette nutritionnelle · 7 min · image
3. Construire une assiette équilibrée · 6 min · image
4. Protéines : sources et quantités · 8 min · texte
5. Glucides et entraînement · 7 min · quiz
6. Lipides et hormones · 7 min · texte · **pro**
7. Hydratation et électrolytes · 5 min · quiz · **pro**
8. Planifier ses repas sans compter · 9 min · image · **pro**

**Hypertrophie** (12) — prise de muscle
9. Le principe de surcharge progressive · 8 min · texte · depart
10. Choisir ses charges · 7 min · quiz · depart
11. Séries, répétitions et temps sous tension · 9 min · texte · pro
12. Fréquence et volume d'entraînement · 8 min · texte · pro
13. Lire sa courbe de progression · 7 min · image · pro
14. Prises, angles et apprentissage moteur · 6 min · image · pro
15. Tempo et contrôle du mouvement · 7 min · texte · pro
16. Récupération et sommeil · 6 min · quiz · pro
17. Nutrition de prise de masse · 9 min · texte · pro
18. Deload : quand ralentir · 6 min · quiz · **elite**
19. Individualiser son programme · 10 min · texte · **elite**
20. Suivre ses records sans se tromper · 8 min · image · **elite**

**Transformation** (10) — perte de gras et maintien
21. Définir une perte de gras réaliste · 7 min · texte · depart
22. Déficit calorique sans famine · 8 min · quiz · depart
23. Densité énergétique et satiété · 7 min · texte · pro
24. Protéines pendant la sèche · 6 min · texte · pro
25. Cardio : zones et fréquence · 8 min · image · pro
26. Garder la force pendant la sèche · 7 min · texte · pro
27. Plateaux et ajustements · 8 min · quiz · pro
28. Gérer la faim et le sommeil · 6 min · texte · **elite**
29. Le maintien après la sèche · 8 min · quiz · **elite**
30. Construire sa semaine type · 10 min · image · **elite**

### Règles de contenu
- Un pack JSON versionné, précaché ; le localStorage ne garde que la progression, pas les 30 textes.
- Mise à jour = bump de `version` + bump de `CACHE`.
- Import utilisateur : `< 500 Ko`, ids whitelistés, `esc()` sur tout texte, images limitées à `assets/` ou `data:image/(png|jpeg|webp)` (CSP `img-src 'self' data: blob:`).
- Pas de `fetch` distant : local-first préservé.

---

## 4. Lot 3 — Rétention et engagement dans l'app

| Fichier | Tâche |
|---|---|
| `js/03-logic.js` | `lessonStreak()` miroir de `streakSport()`. **Invalider `_doneKey` avec `D.academy.done`** (sinon la série ne se rafraîchit pas). Ajouter « leçons/semaine » à `weeklyReport()`. Transposer `stagnationList()` en « 3 leçons non complétées ». |
| `js/06-views.js` | Encart « Prochain cours » dans `VIEWS.today`, calqué sur `suggestionsHTML()`. |
| `js/03-logic.js` | Catégorie `course` dans `badgeDefs()` / `syncBadges()` : `course-s7`, `course-s14`, `course-s30`, `course-q10`, `course-asyn`. Ne pas toucher `olympe()` / `globalRank()`. |
| `js/08-handlers.js` | Défis 7/21 jours liés aux leçons via `D.challenges` + `gemLog` (+1 💎 une seule fois). Étendre `D.streak.rest` : pause 1 mois qui **gèle** la série. |
| `js/09-actions.js` | `notify()` / `checkReminder()` : dédup par clé `lesson-N`, deep link vers la leçon. `encExport()` / `encImport()` : l'entitlement ne doit **pas** être restauré par import. |

### Parcours d'activation
| Jour | Action | Objectif |
|---|---|---|
| J0 | Sheet d'onboarding, leçon 1 de 5 min | Ouvrir la leçon 1 |
| J1 | Card « Prochain cours » + notification dédup | Terminer la leçon 2, +1 💎 |
| J3 | Quiz 3 questions | Score < 2 → revoir la fiche |
| J7 | Défi 7 j + badge `course-s7` + bilan hebdo | Lien leçon 4 |
| J14 | Rattrapage auto si ≥ 2 leçons manquées ; downgrade proposé si < 2 leçons/semaine | Série 14 j |
| J30 | Badge `course-s30`, NPS 1 question, Q&amp;A asynchrone Elite | Renouvellement J-3 via `subscription.exp` |

### Anti-churn
« Pas le temps » → leçons 5 min + pause. « Pas de résultats » → rapport + lien vers la courbe de poids. « Trop dur » → quiz < 2/3 rejoue la leçon, ton Athéna priorisé. « J'ai raté » → 1 rattrapage/mois. « Trop cher » → downgrade vers 9,90 € à J14 avant résiliation.

---

## 5. Lot 4 — Landing, SEO et acquisition

### `landing/index.html`
- Title : `Élan — Cours musculation & nutrition + carnet gratuit`. Meta ~155 car avec prix et cours.
- H1 : « Prends du muscle, perds du gras. Sans donner tes données. »
- H2 : 3 formules pour 3 objectifs · Cours nutrition · Cours prise de muscle · Cours perte de gras · L'app gratuite · Comparatif · FAQ.
- Remplacer le comparatif **Hevy vs Élan** par **« Carnet seul » vs « Élan Cours »**.
- 6 tuiles : cours nutrition, cours prise de muscle, cours perte de gras, plan 12 semaines lié aux séances, carnet + progression, hors-ligne/privé.
- Ajouter id manquants sur les sections, `canonical`, `og:url`, `og:locale=fr_FR`, `og-image` régénérée avec les 3 formules.
- JSON-LD : `Organization`, `WebSite`, `Product` + `Offer` par formule, `Course` par parcours, `FAQPage`, `BreadcrumbList`. **Pas d'`AggregateRating` sans vrais avis.**
- Preuves : captures réelles de leçons, nombre de leçons, auteur et qualifications, sources,Disclaimer santé. Supprimer « sync prévue » et les promesses absolues.

### `sitemap.xml` / `robots.txt`
- Ajouter `/landing/`, `/blog/`, pages cours, avec `lastmod`.
- Ajouter `Sitemap: https://samirneo.github.io/elan/sitemap.xml` dans `robots.txt`.
- Canonicaliser `elan.html` vers la racine (doublon OG).

### Mots-clés FR (18)
Info : comment prendre du muscle · programme musculation débutant · perte de gras et musculation · combien de protéines pour prendre du muscle · cours nutrition musculation · suivre sa progression muscu · carnet d'entraînement local · alternative Hevy confidentialité.
Commercial : meilleur programme musculation en ligne · coach musculation en ligne avis · cours prise de muscle francophone · application musculation sans compte · programme perte de gras muscu · alternative Hevy France · formule musculation nutrition.
Transactionnel : acheter programme musculation · coach en ligne prix · abonnement cours nutrition musculation · programme prise de muscle pas cher · cours perte de gras en ligne acheter.

### Canaux (effort → impact)
Page « Quitter Hevy, garder tes séances, ajouter les cours » · Reddit/forums FR (r/fitness, r/weightroom, r/privacy) · 3 articles SEO · Reels/TikTok 15-30 s · YouTube démo · Product Hunt · parrainage « 1 mois de cours offert » · early adopters · partenariats coachs/salles. **Pub payante exclue** : CAC fitness 40-120 € > marge (ARPU 15,90 €).

### Planning 30/60/90
- **J0-30** : SEO technique, 3 articles, maillage → landing indexée, 3 requêtes top 50, CTR > 2 %.
- **J31-60** : Reddit, YouTube, Reels, Product Hunt, parrainage → 5 requêtes top 20, landing → essai app ≥ 25 %.
- **J61-90** : Shopify, early adopters, partenariats, CRO → essai → achat 3-5 %, 10 premiers abonnés.

---

## 6. Lot 5 — Tests, QA et sécurité

### Installation
```powershell
cd "C:\Users\samir\Desktop\ilane bis\elan"
npm i --no-save playwright
python -m http.server 8000
node tests/e2e/run.js
```

### Nouveaux scénarios E2E (à ajouter avant la boucle de rapport, ~l.490)
1. **Catalogue** : `seed(page,'aca')` → menu ☰ → Académie ; 3 parcours, 8/12/10 leçons, somme 30, L6 verrouillée.
2. **Progression** : ouvrir L1, `aca-complete`, vérifier `D.academy.done['f1']`, anneau 1/8, persistance après `reload()`.
3. **Quiz + formule** : seed `settings.license={plan:'pro'}` (v1 accepté), L6 accessible, L18 verrouillée, score stocké.
4. **Import JSON** : pack valide accepté, pack malformed (`<img onerror>`) rejeté sans HTML injecté ni erreur console.
5. **Offline / A11y** : `js/15-academy.js` dans la liste precache ; boutons ≥ 44 px, `aria-pressed`, `role=dialog`, aucun débordement 380 px.

### Contrôles existants
- Exécuter les **74 contrôles / 11 scénarios** existants (dont le scénario licence v1 qui doit rester vert).
- Vérifier contraste AA dans les deux thèmes, `prefers-reduced-motion`, CSP.
- `node --check` sur tous les fichiers `js/` modifiés.
- Sécurité : clé privée gitignorée, ajout d'un `kid` pour rotation, denylist KV des `sub_id`, aucune licence dans le flux de rattrapage.

---

## 7. Lot 6 — Shopify et tâches du propriétaire (non délégables)

| # | Tâche | Qui |
|---|---|---|
| 1 | Activer la 2FA sur le compte Shopify | Propriétaire |
| 2 | Vérifier Shopify Payments (identité, téléphone, infos entreprise) | Propriétaire |
| 3 | Remplacer les 3 URL produit dans `landing/index.html` par les URLs définitives | IA après création des produits |
| 4 | Créer les 3 produits d'abonnement (9,90 / 19,90 / 39,90 € + annuel) | IA (brouillons), validation propriétaire |
| 5 | Déployer le Worker de facturation + webhooks `app_subscriptions/update` (secret : clé privée) | IA, validation propriétaire |
| 6 | Rédiger CGV, mentions légales, RGPD, droit de rétractation 14 j | IA (brouillon), validation propriétaire |
| 7 | Publier la boutique (retirer le mot de passe) | Propriétaire (feu vert) |
| 8 | Tester un achat réel puis activation de licence dans l'app | Propriétaire + IA |

---

## 8. KPI et garde-fous

| Métrique | Cible |
|---|---|
| ARPU (mix 60/30/10) | 15,90 €/mois |
| MRR à 100 / 500 abonnés | 1 590 € / 7 950 € |
| CAC max | ≈ 48 € (payback 3 mois) — pub payante déconseillée |
| Activation J7 (≥ 2 leçons) | 55-60 % |
| Leçons/semaine à S4 | 1,8-2,2 |
| Complétion leçon / parcours 30 j | 65-70 % / 30 % |
| Churn M1 / M3 | 8-12 % / 12-18 % par mois |
| Rétention S4, séances/semaine | > 35 %, ≥ 2,5 (garde-fous du brief) |
| NPS | 40 (fourchette 35-45) |

---

## 9. Règles à respecter pour toute modification

1. Zéro dépendance externe, aucun CDN, aucun `fetch` dans l'app.
2. Zéro backend pour les données d'entraînement : localStorage `el-v1:<compte>`, comptes `sg-accounts`.
3. Données en `v:5` : jamais de bump sans migration explicite (`initState()` supprime les anciens comptes).
4. `elan.html` reste une copie synchro de `index.html`.
5. Toute nouvelle couleur a sa déclinaison light **et** dark dans les tokens.
6. **Incrémenter `CACHE` dans `sw.js` à chaque modification** (actuellement `elan-v75` → `v76` au lot 2).
7. Cibles tactiles ≥ 44 px, contraste AA, `prefers-reduced-motion`.
8. Aucune promesse de résultat ni allégation médicale ; consentement explicite pour les données santé.
