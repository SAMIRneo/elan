# Élan — carnet d'entraînement

**🌐 En ligne** : https://samirneo.github.io/elan/ (GitHub Pages, dépôt `SAMIRneo/elan`, branche `master`, dossier `/elan`). Tout le projet est rangé dans ce dossier ; `index.html` est la page servie et `elan.html` en est une copie. La DA et la logique sont désormais dans `styles.css` et `app.js` (phase 0 du plan « challenger Hevy », voir `PRODUCT-BRIEF.md`).

Version 4 — **reconstruite de zéro**. La v3 multi-sport était trop éparpillée : on resserre tout autour de trois piliers — **musculation, cardio, streak** — en gardant ce qui servait vraiment (progression, poids/IMC, exos, défis, nutrition, cycle, Panthéon) et en supprimant les sports variés (padel, escalade, natation, volley…), remplacés par un **onglet Cardio complet** (course, vélo, corde, rameur, HIIT, marche).

> Les données de la v3 sont abandonnées automatiquement au premier lancement : l'app repart d'un onboarding vierge.

## Les 3 piliers

- 🔥 **Streak** — 1 séance (muscu ou cardio) valide le jour. Le bouton 😴 « Jour de repos » protège la série. Bandeau des 7 derniers jours, record personnel.
- 🏋️ **Musculation** — bibliothèque complète de salle (pectoraux, dos, épaules, biceps, triceps, jambes, abdominaux, cardio), par groupe musculaire, avec recherche. Un exercice de séance contient **plusieurs séries**, chacune avec son poids (décimales françaises acceptées, ex. 22,5) et ses répétitions ; bouton « ＋ Ajouter une série » pré-rempli avec la série précédente, chaque série modifiable/supprimable. Programmes guidés **Push / Pull / Legs / Full body** (fixes mais modifiables), séance libre, ajout d'exos à la volée, note et avis ⭐. Chaque série alimente Progrès (volume = Σ poids × reps, poids max, meilleure série, nombre de séries), l'historique (« 10 × 45 kg · 10 × 55 kg »), les records, les badges et la streak.
- 🏃 **Cardio** — onglet complet : course, vélo, corde, rameur, HIIT/Tabata, marche rapide. Durée, distance (ou nombre de tours), note, avis, historique et records par mode.

## Écrans secondaires

- 📈 **Progrès** — heatmap 16 semaines, minutes sur 7 jours, répartition muscu/cardio, pesée + courbe de poids + IMC, exploration de toutes les mesures par sport → exo → mesure avec courbe.
- 📋 **Exercices** (menu ☰ ou **Muscu → Programmes → Catalogue**) — catalogue coché (échauffement / exercices / cardio / étirements / perso) avec **recherche** et **filtre par groupe musculaire**, bouton **📊 Mesurer** (kg, reps, séries, temps, distance, vitesse) qui enregistre la mesure **et** compte comme séance, exos personnalisés (nom + groupe, sauvegardés en localStorage, sans doublon).
- 🍽️ **Nutrition** — Mifflin-St Jeor (+ variantes sèche/prise), 3 modes de saisie (assiettes, plats pesés, direct), compteur d'eau.
- 🎯 **Défis** — **24 défis variés** (pompes, planche, HIIT, burpees, jumping jacks, marche rapide, nage en sec…), **tous réalisables sans équipement**, au poids du corps. Chaque défi a une **explication courte** affichée sur l’écran Défis et sur l’écran Jour (ex. « HIIT : 30 s d’effort intense puis 30 s de repos, à répéter »). Rotation déterministe par date sur un cycle complet de 24 jours (aucun défi répété avant 24 jours). Validation manuelle, **+1 💎 par défi** (une seule fois par défi, pas de ferme).
- 🛍️ **Boutique** (menu ☰) — cosmétiques achetés avec les gems, **aucun avantage sportif** : styles de flamme de streak, titres à côté du prénom, cadres de profil, bannières de profil (12 objets, 8–18 💎). Acheter équipe automatiquement ; chaque catégorie peut être retirée. **Vrais effets visuels** : flamme photo qui vacille avec étincelles montantes, cadres en anneaux SVG à reflets métalliques qui pulsent, titre gravé avec balayage lumineux, bannière animée (haze/dégradé mobile, pulsation néon), et bursts de particules 💎/✨/🌿/⚡ à la validation d'un défi, à l'achat et à l'enregistrement d'une séance. `prefers-reduced-motion` désactive les animations.
- 🌙 **Cycle** — uniquement pour les profils femme : phase du jour, conseil, calendrier mensuel, réglages.
- 🏛️ **Panthéon** — **20 badges dessinés en SVG par discipline** (or & laurier), répartis en 5 catégories de conditions : séances, streak, volume (kg soulevés / km cumulés), records/PR et régularité hebdo. Rangs : Éphèbe → Guerrier → Héros → **Demi-dieu quand un sport est validé en entier (20 badges)** → **Divinité quand les deux le sont (40 badges)**.
- 👤 **Profil** — identité, IMC, rythme hebdo, récap des rangs, export/import JSON, multi-comptes. Le thème clair/sombre et les couleurs se règlent depuis l’en-tête (☀️/🌙 et 🎨).

L'avatar par défaut est une **silhouette vectorielle** (plus d'emoji 👤). Les 12 cosmétiques sont illustrés par des **photos réalistes importées localement** dans `assets/` (sources Pexels, voir `assets/CREDITS.md`). La **bannière photo est affichée en haut de tous les écrans** (en haut de la page, elle défile avec le contenu — pas de sticky —, clic → Profil). Le cadre laurier est une **couronne de laurier dorée dessinée en SVG** autour du compte. **Rendu réaliste à l’équipement pour les 12 cosmétiques** : cadres or/électrique en anneaux SVG aux reflets métalliques (même traitement que la couronne de laurier), flammes issues des photos découpées en forme de flamme, titres sur plaques de métal gravé (or, glace, laurier) et bannières photo. Les effets restent animés (glow, vacillement, balayage) et respectent `prefers-reduced-motion`. La bannière Temple montre un **vrai temple grec au coucher de soleil**.

**Photo de profil** : dans Profil, **galerie persistante** — jusqu'à 8 photos importées uniquement (plus aucun avatar fourni ; import multiple, redimensionnement 256×256 via canvas, stockage localStorage, aucun envoi réseau). Chaque photo importée reste sélectionnable, avec suppression individuelle ou totale, plus retour à la silhouette.

**Couleurs — système simplifié** : **2 couleurs seulement** — le fond (`--bg`) et les boutons/actions (`--ac`). Tout le reste (cartes, bordures, textes, contours) est dérivé automatiquement, avec des détails dorés. Le bouton 🎨 de l’en-tête ouvre une modale avec **6 thèmes prédéfinis** (Rouge & or par défaut, Marbre & or, Nuit étoilée, Pourpre royal, Émeraude, Acier) et **2 sélecteurs libres** (fond, boutons). Les couleurs sont **enregistrées séparément pour le mode sombre et le mode clair** ; le bouton « Basculer » de la modale permet de régler l’autre mode sans quitter la modale. Anciens réglages (swatches, duos, contour) supprimés ; les anciennes données sont migrées automatiquement vers le nouveau format `settings.pal`.

**Surcharge** : dans la séance muscu, chaque exo ayant un historique affiche « Dernière fois : … » et un bouton **⚡ Surcharge** qui ouvre une saisie **manuelle** (kg / répétitions) pré-remplie avec ta dernière série — elle **ajoute une nouvelle série** à l'exercice ; c'est toi qui indiques ce que tu as réellement fait.

Les animations CSS (flamme, cadres, titres, sweeps) restent appliquées par-dessus. Navigation basse sur 5 entrées (Jour / Muscu / ＋ / Cardio / Progrès) ; le menu ☰ donne accès aux écrans secondaires.

## Internationalisation

Bouton `FR / EN` dans l'en-tête. `js/14-i18n.js` traduit les libellés d'interface par correspondance exacte de nœuds texte (les données saisies par l'utilisateur ne sont jamais traduites). Le choix est persisté dans `settings.lang`. Couverture actuelle : navigation, titres d'écrans, onglets et actions principaux — les textes longs et les données restent en français.

**Fiches exercices** : 101 fiches générées automatiquement (description + 3 points clés classés par type de mouvement) dans `EX_INFO` (`js/06-views.js`), avec animation sprite locale.

## Modèle 100 % gratuit (mise à jour)

Aucun compte externe n'est nécessaire :

- **Licences Pro locales** : `node tools/make-license.js pro email 365` génère un fichier signé Ed25519. L'app vérifie la signature **hors-ligne** avec sa clé publique intégrée (`js/12-license.js`). La clé privée (`tools/license-private.txt`) reste chez le propriétaire et est gitignorée.
- **Sync pair-à-pair gratuite** (`js/13-sync.js`) : WebRTC sans serveur avec échange manuel des codes SDP. Chiffré de bout en bout, zéro backend, zéro abonnement. Vérifié entre deux appareils (données remplacées après confirmation).
- Le cloud optionnel (Cloudflare/Supabase) et Shopify restent des pistes, **pas des dépendances**.

## Landing page (GTM)

`landing/index.html` : page statique autonome qui reprend le design system Athlete OS — comparatif honnête Hevy vs Élan, 6 fonctionnalités, section confidentialité, tarifs prévus (gratuit / Pro / Lifetime) et FAQ. Aucun dépendance, aucun script, responsive 390 → 1440 px. Elle est precachée par le service worker (`CACHE` `elan-v81`) et accessible en `https://samirneo.github.io/elan/landing/`.

## Phases 2 à 4 — intelligence, portabilité, écosystème

- **Phase 2** : cycle d'entraînement (Force / Volume / Endurance / Équilibre), rapport hebdomadaire calculé localement (3 insights), détection de stagnation sur 3 séances, rappels `Notification` quotidiens activables.
- **Phase 3** : export/import **chiffré** (AES-GCM, clé PBKDF2 dérivée d'une phrase secrète, aucun serveur), horodatage de la dernière sauvegarde dans Profil. *La sync cloud multi-appareils n'est pas implémentée : elle nécessite un backend et un choix d'hébergement.*
- **Phase 4** : suivi **GPS** des séances cardio (Geolocation API + distance haversine, aucun envoi réseau), défis partagés par code (Web Share API / presse-papiers), codes d'ami. *Pas d apps natives ni d'intégration Apple Health / Garmin dans cette version.*

## Phase 1 — parité Hevy (en cours)

Fonctionnalités ajoutées :

- **Import Hevy** (CSV ou JSON) depuis le menu Comptes : fusion des séances, détection automatique des exercices (création des exos inconnus), ignore les doublons, conserve les données existantes.
- **Suggestion de progression** : pour chaque exo, prochaine charge/répétitions calculée depuis la dernière séance (incrément 2,5 kg si ≥ 8 reps), 1RM estimé par Epley. Affichée sur Jour (« Prochain pas ») et dans la séance.
- **Timer de repos** : boutons 60/90/120 s, compte à rebours et barre de progression dans la séance muscu.
- **Routines avec objectifs** : l'éditeur de programme permet de définir kg/reps cibles par exercice ; ils pré-remplissent les séries au démarrage de la séance.
- **Historique par exercice** dans Progrès : courbe de charge, 1RM estimé, meilleures séries et sélecteur d'exercice.
- **Fiches exercices** : bouton « Fiche » dans le catalogue, avec animation locale, description et points clés pour les exos principaux (repli générique par groupe musculaire).

## Architecture (phase 0 — challenger Hevy)

Le monolithe a été découpé en trois fichiers locaux, sans dépendance ni CDN :

- `index.html` — structure, CSP, liens vers les assets (~1,4 Ko) ; `elan.html` en est une copie synchro.
- `styles.css` — toute la DA (tokens v6 + surcharge v7 + correctifs accessibilité), ~32 Ko.
- `js/app.js` — point d'entrée unique : `import` des 14 modules dans l'ordre.
- `js/14-i18n.js` — bascule FR/EN (bouton dans l'en-tête), dictionnaire de libellés d'interface appliqué aux nœuds texte. Les données utilisateur ne sont pas traduites.
- `js/01-core.js` à `js/13-sync.js` — la logique découverte par domaine : utilitaires/icônes/catalogues, état & stockage, logique métier, compagnon, rendu, vues, feuilles, handlers, actions, démarrage, licences, P2P. Ce sont de **vrais modules ES** (`type="module"`, portée propre, strict mode) : chaque module publie ses symboles sur `globalThis` pour éviter de réécrire les milliers de références — étape de transition avant des imports nominatifs complets.
- `DESIGN.md` — design system (tokens, typographie, composants, motion, a11y).
- `PRODUCT-BRIEF.md` — cadrage produit « challenger Hevy » (roadmap, prix, métriques).

Le service worker précache `styles.css` et les 10 fichiers `js/` (`CACHE` `elan-v67`). Les fichiers sont chargés dans l'ordre dans `index.html` ; ils partagent le scope global (pas de bundler, pas d'import). Prochaine étape : convertir ces scripts en modules ES avec import/exports explicites une fois la parité Hevy engagée.

## Design (v7 — Athlete OS)

Direction « data-first » : fond obsidienne bleuté `#0b0d10`, surfaces `#171c23` → `#28313b`, **accent lime `#c8ff3d`** et ambre `#ffb347` pour les records. Chiffres en monospace tabulaire très grands, titres condensed, libellés 9–10 px en majuscules espacées. L'écran Jour est une **grille bento** (série en héros, objectif avec anneau de progression, volume 7 jours avec sparkline, défi, humeur, objectif du jour). La navigation basse devient un **dock flottant** en pilule avec bouton `＋` circulaire et indicateur actif lime ; les icônes SVG remplacent les emojis dans la nav, l'en-tête et les titres d'écran (🔥 💎 sont conservés). Sur ≥ 1280 px, la coquille s'organise en rail latéral + contenu + panneau compagnon. Les compteurs s'animent à l'ouverture, les barres et anneaux se remplissent — le tout désactivé par `prefers-reduced-motion`.

Mode clair en miroir : accent assombri `#4f6b00` pour préserver le contraste (WCAG AA). Cibles tactiles ≥ 44 px, français tutoyé.

**Compagnon** : personnage **pixel art en corps entier**, placé sur le côté gauche de l'app, avec une **bulle dorée qui s'anime quand il parle** (bordure or, halo, lettrage espacé). Sur écran large (≥ 1280 px), il occupe la marge de gauche en grand (192 × 288 px) ; sur écran étroit il reste compact en bas (64 × 96 px). Feuilles de sprites `assets/coach-apollon.png` (laurier,drapé clair) et `assets/coach-athena.png` (casque d'or, tunique bleue) : **6 poses × 2 frames de bouche** (fermée / ouverte), rendu `image-rendering:pixelated`. La bouche bat pendant le message, la pose change au message suivant, toutes les 9 secondes et via le bouton « Changer de pose » dans la modale. **Apollon** pour les profils homme, ton solaire et direct ; **Athéna** pour les profils femme, ton bienveillant. Le compagnon peut être masqué depuis Profil ou depuis sa modale : la carte « Compagnon » affiche alors son état (**Masqué** / **Visible**) et un bouton clair **« Réafficher Apollon » / « Réafficher Athéna »** (selon `profile.sexe`) le ramène immédiatement, avec un toast de confirmation. Un petit bouton discret reste aussi accessible dans l'en-tête, à côté de la langue et du thème, pour le réafficher sans passer par Profil. La préférence est stockée dans `settings.coachHidden`, conservée au rechargement.

**Bonhommes d'exercice** : la feuille locale `assets/ex-figures.png` contient **un personnage unique par exercice** : 97 exos × 2 frames = 194 cases (14 × 14). Chaque exercice a son propre geste et sa propre variation (angle, couleur du matériel, teinte du haut) : développé couché, incliné, écarté, pompes, dips, tractions, tirage, rowing, soulevé de terre, shrug, élévations, curl, extension triceps, kickback, squat, presse à cuisses, fentes, leg extension/curl, hip thrust, mollets, crunch, gainage, ab wheel, course, vélo, rameur, corde, marche, étirements… L'association se fait par ID dans `EX_FIG_DATA.map`, avec repli par groupe musculaire pour les exos personnalisés. Les bonhommes apparaissent dans le catalogue, la séance muscu, le sélecteur, l'écran cardio et les activités récentes. Aucun asset distant : l'app reste hors-ligne.

## Contraintes (à respecter pour toute modification)

1. Zéro dépendance externe : `index.html` (structure), `styles.css` (DA), `app.js` (logique) — tous servis en local, aucun CDN. `elan.html` reste une copie synchro de `index.html`
2. Zéro backend, données en localStorage (`el-v1:<compte>`), comptes dans `sg-accounts`
3. Version de données `v:5` (actuelle) — `v:4` est **migrée automatiquement une seule fois** (un ancien exo « 1 poids / 1 reps » devient 1 série) et une copie de l'ancien format est conservée dans `el-v4-backup:<compte>` avant conversion ; toute structure plus ancienne déclenche une remise à zéro
4. Toute nouvelle couleur a sa déclinaison light **et** dark dans les tokens
5. **Incrémenter `CACHE` dans `sw.js` à chaque modification** (actuellement `elan-v75`) — la page est network-first avec `cache:"no-store"` pour éviter les 304 masquant une nouvelle version, mais retombe sur le cache si la réponse n'est pas ok
6. Cibles tactiles ≥ 44 px
7. L'onglet Cycle n'apparaît que si `profile.sexe === "femme"`

## Test local

```powershell
python -m http.server 8000
# → http://localhost:8000
```

Checklist : onboarding → séance muscu (plusieurs séries kg/reps + ⭐) → séance cardio (durée + distance) → streak + jour de repos → défi + humeur → mesure d'exo → poids → Progrès (volume, heatmap, courbes) → bibliothèque (recherche, filtres, exo perso) → Nutrition → Défis → Panthéon → Profil (thèmes, couleurs, export/import, comptes) → dark/light → reload (persistance) → offline (couper le serveur, recharger).

**Tests navigateur (optionnels)** : `npm i --no-save playwright` puis `node tests/e2e/run.js` (Edge installé, viewport 380 × 800). **74 contrôles / 11 scénarios** : migration, bibliothèque, exos perso, séries, décimales, Phase 1 (progression, timer, fiche, routine avec objectif), import Hevy (avec déduplication), Phases 2-4 (rapport, périodisation, défi partagé, GPS, export/import chiffré), licence Ed25519, service worker + rechargement hors-ligne, sync P2P entre deux contextes. Captures et rapport dans `tests/e2e/artifacts/`. Le scénario licence exige `tools/license-private.txt` (clé locale, gitignorée) ; à défaut il vérifie le rejet d'une licence invalide. La clé privée ne doit jamais être commitée.

## Audit (5 reviewers, nov. 2026)

Audit croisé **code / sécurité / UI-accessibilité / QA fonctionnelle / perf-propreté**, puis corrections appliquées :

- **Records** : la détection comparait des champs inexistants → chaque mesure était un record. Désormais, une record n'est compté que s'il bat une mesure **antérieure** du même exo (la 1ʳᵉ mesure sert de référence).
- **Streak** : le jour en cours non validé ne fait plus tomber la série à 0.
- **Import / stockage** : schéma strict (`sanitizeData()`), limite 2 Mo, reconstruction d'un objet propre, whitelist des badges/cosmétiques, `safeGet/safeSet` avec `try/catch` → plus de XSS ni d'écran blanc sur fichier corrompu.
- **Migration v4** : ne supprime plus que les comptes réellement anciens.
- **Navigation** : le « ＋ » central ouvre bien « Nouvelle activité », le menu « Changer de compte » ouvre le sélecteur.
- **Cardio** : durée/distance/tours conservés lors d'un redessin ; champ tours enfin éditable en HIIT/corde.
- **Compte démo** : supprimé — plus de bouton démo, et tout ancien compte `demo` est nettoyé au démarrage.
- **Panthéon** : faute de frappe `olymppe` corrigée → la DA or/laurier s'applique de nouveau.
- **Contraste clair** : token `--ac-text` dédié au foreground (le fond lime reste inchangé), `--dim` renforcé, `--ol-shine` pour les rangs.
- **ARIA / tactile** : `role=dialog`, focus, `aria-live`, `aria-pressed`, `aria-current`, cibles ≥ 44 px, `:focus-visible`.
- **SW** : same-origin, pas de fallback HTML sur les assets, purge limitée aux caches `elan-`, installation tolérante, revalidation en arrière-plan.
- **Divers** : suppression des records fantômes, compteur d'eau quotidien, vocabulaire de mesures unifié, validation des bornes profil, manifest v4, OG tags, `.gitattributes`, suppression du code mort.
