# Politique de confidentialité — Élan (BROUILLON)

> ⚠️ Brouillon à valider avant publication.

## Principe

Élan est **local-first** : les séances, mesures, poids, objectifs et progression dans les cours sont stockés dans le navigateur de l'utilisateur (`localStorage`), sur son appareil. Il n'existe pas de compte obligatoire et l'application ne fait **aucun appel réseau** (aucun analytics, aucun CDN, aucune télémétrie).

## Données traitées

| Finalité | Données | Lieu |
|---|---|---|
| Carnet d'entraînement | séances, séries, poids, reps, records, routines | localStorage de l'appareil |
| Cours | leçons terminées, scores de quiz, préférences | localStorage de l'appareil |
| Abonnement | e-mail, identifiant d'abonnement Shopify, plan | Shopify + Worker de facturation |
| Envoi de la licence | adresse e-mail | Worker + prestataire e-mail (Resend) |

Les données de santé (poids, objectifs, séances) ne sont **jamais** envoyées au Worker ni à Shopify.

## Droits

Conformément au RGPD, l'utilisateur peut demander accès, rectification, effacement, opposition et portabilité de ses données. L'effacement local se fait depuis Profil → Effacer mes données. Pour les données de facturation (e-mail, abonnement), écrire à iale56173@gmail.com.

## Cookies et traceurs

Aucun cookie publicitaire, aucun traceur tiers, aucun fingerprinting. Le service worker ne sert que des fichiers locaux.

## Sécurité

Licence vérifiée hors-ligne par signature Ed25519. Export chiffré AES-GCM avec phrase secrète dérivée par PBKDF2. Aucune clé privée n'est embarquée dans l'application.

## Enfants

Le service n'est pas destiné aux mineurs de 15 ans.
