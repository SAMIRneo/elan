# Élan — Product Brief (positionnement B : challenger Hevy)

> Version 2 — 28 nov. 2026. Remplace la version 1 (positionnement « carnet privacy-first »).
> Décision utilisateur : **Élan doit rivaliser avec Hevy**, pas se cacher dans une niche.

---

## 0. Mise à jour — modèle 100 % gratuit

Le brief initial supposait un backend payant (Cloudflare/Supabase) et Shopify. **Décision utilisateur : tout faire gratuitement, sans compte externe.** Remplacements livrés :

- **Sync** : WebRTC pair-à-pair avec codes SDP échangés manuellement (`js/13-sync.js`). Aucun serveur, chiffrement DTLS, vérifié entre deux appareils.
- **Licences Pro** : fichier signé Ed25519 généré localement (`tools/make-license.js`), vérifié hors-ligne par l'app (`js/12-license.js`). Aucun Shopify, aucun Stripe.
- Le reste du brief (parité Hevy, IA, landing) reste valable ; les sections sync/paiement ci-dessous décrivent l'option historique, pas le choix retenu.

## 1. Décision

**GO, mais avec un coude tactile obligatoire.**

On ne bat pas Hevy en copiant Hevy. On le bat sur un point précis :

> **Hevy, mais tes données restent chez toi — et l'app te dit quoi faire ensuite.**

Le produit doit atteindre la **parité fonctionnelle sur le carnet de musculation** (séries, routines, historique, PR, analytics, timer, bibliothèque d'exercices) tout en gardant trois avantages que Hevy ne peut pas copier facilement :
1. **local-first par défaut** (fonctionne hors ligne, pas de compte obligatoire) ;
2. **sync optionnelle chiffrée de bout en bout** (le cloud devient un choix, pas une obligation) ;
3. **coach de progression intégré** (suggestion de charge/reps calculée, pas un simple journal).

Objectif : devenir **l'alternative crédible** pour les utilisateurs de Hevy qui veulent de la puissance sans céder leurs données — et pour les francophones qui trouvent Hevy trop anglo-centré.

**Honesté** : c'est un projet de **12 à 18 mois**, pas un sprint. La première étape est un MVP de parité en 6 semaines.

---

## 2. Qui on attaque et avec quoi

| Dimension | Hevy (référence) | Élan aujourd'hui | Cible à 6 mois |
|---|---|---|---|
| Séries / poids / reps | ✅ | ✅ | ✅ + supersets, dropsets, timer |
| Routines / templates | ✅ bibliothèque + custom | ⚠️ fixes, éditables à la main | ✅ éditeur complet, partageables |
| Historique par exo | ✅ graphes | ⚠️ mesures seulement | ✅ graphes kg/reps/1RM/volume |
| PR / records | ✅ | ✅ approximatifs | ✅ PR par exo, date, graphique |
| 1RM / calculs | ✅ | ❌ | ✅ |
| Heatmap musculaire | ✅ | ❌ | ✅ |
| Bibliothèque d'exercices | ✅ 1 000+ avec vidéos | ⚠️ 97, sprites animés | ✅ 200+ avec fiches + animations SVG |
| Progressive overload | ⚠️ basique | ❌ | ✅ suggestions calculées |
| Périodisation | ❌/⚠️ | ❌ | ✅ modèles linéaire / ondulatoire / deload |
| Cardio GPS / FC | ⚠️ limité | ⚠️ saisie manuelle | ⚠️ Apple Health + GPS |
| Sync multi-appareils | ✅ cloud | ❌ | ✅ E2EE optionnelle |
| Social | ✅ feed, amis, défis | ❌ | ✅ opt-in, groupes privés |
| Offline | ❌ | ✅ | ✅ (avantage) |
| Confidentialité | ⚠️ cloud par défaut | ✅ totale | ✅ (avantage) |
| Langue | anglais surtout | français | FR + EN |
| Prix | abonnement | gratuit | gratuit + Pro moins cher |

**Le fossé à combler** : routine builder, historique par exercice, 1RM, heatmap, bibliothèque, sync. **L'avantage à creuser** : offline/privacy + progression intelligente.

---

## 3. Persona cible

**Thomas, 29 ans** — 4 séances/semaine en salle, 3 ans de pratique.
- Utilise Hevy depuis 2 ans, a 400 séances dedans.
- Commence à trouver l'interface lourde et le cloud « un peu invasif ».
- Veut voir sa progression par exo et savoir quoi charger la prochaine fois.
- Accepterait de payer **moins cher qu'Hevy** pour un outil plus clair et plus privé.
- Barrière à la migration : **ses 400 séances**. Donc l'import Hevy est la fonctionnalité n°1 de l'acquisition.

---

## 4. Vision 10 étoiles

1. importer un compte Hevy en 1 clic (JSON/CSV) et retrouver l'historique, les PR et les routines ;
2. routines éditables avec périodisation et décharges automatiques ;
3. écran séance avec timer de repos, supersets, suivi des temps ;
4. fiche exercice avec animation, angles, erreurs communes, variantes ;
5. graphe par exo : kg, reps, volume, 1RM estimé, PR ;
6. coach qui dit « 42,5 kg × 8 cette semaine, puis 45 kg » ;
7. sync E2EE optionnelle entre téléphone, tablette, web ;
8. groupes privés et défis entre amis, sans feed public obligatoire ;
9. Apple Health / Google Fit / Garmin en lecture seule ;
10. PWA installable + apps natives légères + widgets.

---

## 5. MVP de parité (6 semaines)

**Dans le MVP :**
1. **Import Hevy** (JSON/CSV) — migration en 1 clic, avec aperçu et validation.
2. **Éditeur de routines** : créer, dupliquer, réordonner, ajouter des exos, définir séries/reps/kg cibles.
3. **Timer de repos** configurable + supersets dans la séance.
4. **Historique par exercice** : graphe kg / reps / volume / 1RM estimé + liste des PR.
5. **Bibliothèque enrichie** : fiches techniques textuelles + animations SVG locales, recherche, filtres.
6. **Suggestion de progression** basée sur la dernière séance (Epley 1RM + incréments de 2,5 kg).

**Dehors pour l'instant** : sync cloud, social, GPS, nutrition avancée, IA générative, apps natives.

**Anti-goal** : ne pas devenir un réseau social. Le social reste **opt-in et privé**.

---

## 6. Métriques

**North Star** : *utilisateurs actifs 4 semaines avec ≥ 8 séances loguées et ≥ 1 routine personnalisée.*

| Métrique | Cible |
|---|---|
| Import Hevy réussi | > 80 % des tentatives |
| Temps import → première séance | < 10 min |
| Création d'une routine dans les 7 jours | > 50 % |
| Séances/semaine à S4 | ≥ 2,5 |
| Suggestions acceptées | > 30 % |
| Conversion Pro | 4–8 % |
| Rétention S4 | > 35 % |

---

## 7. Modèle économique

Hevy est en abonnement. Pour être un challenger crédible, il faut un prix clair et plus bas.

- **Gratuit** : carnet illimité, bibliothèque, 3 routines, timer, historique de base, 1 PR par exo.
- **Élan Pro — 3,99 €/mois ou 29,99 €/an** : routines illimitées, analytics avancés (1RM, heatmap, cycles), suggestions de progression, export auto, sync E2EE, thèmes, widgets.
- **Élan Lifetime — 79 € une fois** : tout Pro à vie, pour les early adopters et les réfractaires au cloud.

**Différenciateur prix** : moins cher que Hevy Pro, pas de pub, pas de revente de données, et l'option « achat unique » que Hevy n'offre pas.

**Infrastructure** : sync E2EE = backend minimal (Cloudflare Workers + Durable Objects ou Supabase), financé par Pro. Les données restent chiffrées côté client ; le serveur ne voit rien.

---

## 8. Roadmap par phases

### Phase 0 — Fondations (2 sem.)
- Terminer les audits (accessibilité, perf, PWA) — en cours.
- **Découper le monolithe** : `index.html` → modules JS/CSS (la croissance du produit l'exige).
- Design system complet (tokens, composants, typographie).
- Landing page avec tableau comparatif Hevy vs Élan.

### Phase 1 — Parité carnet (6 sem.)
- Import Hevy + export amélioré.
- Éditeur de routines + templates.
- Timer de repos + supersets.
- Historique par exo + 1RM + PR.
- Bibliothèque 200 exos avec fiches + animations.

### Phase 2 — Intelligence (6 sem.)
- Moteur de progression (Epley, incréments, deload).
- Périodisation (linéaire, ondulatoire, force/endurance).
- Rapport hebdo + notifications.
- Détection de stagnation et de plateau.

### Phase 3 — Confiance & portabilité (6–8 sem.)
- Sync E2EE optionnelle + multi-appareils.
- Récupération de compte par clé locale.
- PWA installable ++ (widgets, badges, partage).
- FR + EN.

### Phase 4 — Écosystème (8+ sem.)
- Groupes privés + défis opt-in.
- Apple Health / Google Fit / Garmin.
- Cardio GPS.
- Apps natives (Capacitor) + AI coach (assisté, pas génératif sauvage).

---

## 9. Go-to-market

1. **Page « Quitter Hevy »** : tableau comparatif, import en 1 clic, prix, captures.
2. **Reddit / forums** : r/fitness, r/weightroom, r/privacy, groupes francophones — message honnête : « on construit l'alternative local-first, voici ce qui manque encore ».
3. **Product Hunt** en fin de Phase 1.
4. **Programme early adopters** : Lifetime 79 € limité aux 500 premiers, en échange de retours.
5. **Parrainage** : 1 mois Pro offert pour chaque ami arrivé via un lien.
6. **Contenu** : « Pourquoi votre carnet d'entraînement devrait rester sur votre téléphone », comparatifs, changelog public.

---

## 10. Risques

| Risque | Mitigation |
|---|---|
| Hevy a un effet réseau et 1 M+ d'utilisateurs | Ne pas attaquer le social de front ; gagner par la qualité du carnet + import |
| Le mono-file ne tient pas la croissance | Découpage dès la Phase 0 |
| Backend = coût = trahison du local-first | Sync strictement optionnelle, E2EE, financée par Pro |
| PWA moins « native » que Hevy | Investir dans PWA ++ et widgets avant les apps natives |
| Données de santé = RGPD | Pas de claim médical, consentement explicite, chiffrement, pas d'analytics tiers |
| Copier Hevy sans coude distinct | Perdre. Le coude est privacy + progression. |

---

## 11. Prochaines actions (dans l'ordre)

1. **Figer les audits** (en cours : corrections appliquées, 37/37 tests verts, vérification finale à refaire).
2. **Découper le monolithe** en modules — condition sine qua non pour grandir.
3. **Construire l'import Hevy** — c'est la porte d'entrée des utilisateurs existants.
4. **Éditeur de routines + timer + historique par exo** — parité.
5. **Landing page comparatif + pricing**, puis early adopters.

**Résumé brutal** : tu ne bats pas Hevy en 3 semaines. Tu peux battre *l'Hevy que certains utilisateurs commencent à trouver trop lourd* en 6 mois, à condition d'être excellent sur l'import, la routine et la progression — et de rester le seul à pouvoir dire « tes données ne quittent pas ton téléphone sauf si tu le decides ».
