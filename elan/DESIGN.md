# Élan — Design System (v7 « Athlete OS »)

Source de vérité : `styles.css` + `js/01-core.js` (tokens et helpers). Ce document décrit les tokens et composants à réutiliser.

## 1. Couleurs

Deux thèmes pilotés par `data-theme` sur `<html>` + variables inline posées par `applyTheme()` dans `js/02-state.js`.

| Token | Dark | Light | Usage |
|---|---|---|---|
| `--bg` | `#0b0d10` | `#f7f8f4` | Fond de page |
| `--bg2` | `#12161b` | `#edf0e8` | Feuilles modales |
| `--card` | `#171c23` | `#ffffff` | Surfaces |
| `--card2` | `#1e252e` | `#f0f3ea` | Champs, sous-surfaces |
| `--card3` | `#28313b` | `#e3e8da` | Pistes, puces |
| `--tx` | `#f2f6f8` | `#111a12` | Texte principal |
| `--mut` | mix 42 % | mix 26 % | Texte secondaire |
| `--dim` | mix 46 % | mix 30 % | Libellés (≥ 4,5:1 sur `--card2`) |
| `--line` / `--line2` | `#27303a` / `#384552` | `#dce3d5` / `#c6d0bf` | Bordures |
| `--ac` | `#c8ff3d` | `#4f6b00` | Action unique (lime) |
| `--ac-tx` | `#0b0d10` | `#ffffff` | Texte sur accent |
| `--ac-soft` | rgba lime 13 % | rgba vert 11 % | Fonds d'accent |
| `--hi` | `#ffb347` | `#8a5a00` | Records / PR |
| `--ok` / `--bad` / `--info` | vert / rouge / bleu | déclinaisons sombres | Sémantique |
| `--maj` / `--maj-hi` | `#e7c873` / `#fff0c4` | or | Rangs Panthéon |
| `--sh` / `--sh-glow` | ombre / halo lime | ombre douce | Profondeur |

**Règle** : toute nouvelle couleur est déclarée dans les deux thèmes. Contraste AA obligatoire. `applyTheme()` doit rester la seule source des tokens dérivés.

## 2. Typographie

- **Titres** : `"Arial Narrow", "Segoe UI Variable Display", sans-serif`, 700–800, `letter-spacing:-.035em`.
- ** Corpus** : `"Segoe UI Variable Display", "Avenir Next", sans-serif`, 14 px / 1,55.
- **Chiffres** : `.mono`, `ui-monospace, "Cascadia Mono", Consolas`, `font-variant-numeric: tabular-nums`.
- **Échelle** : 9/10 (déconseillé), 11 (labels), 12 (small), 14 (base), 18 (h2 sheet), 27–35 (h1 page), 40–64 (KPI).

## 3. Espacement & formes

- Échelle : 4 / 8 / 12 / 16 / 24 / 32 px.
- Rayons : 8 (champs), 12 (cartes), 16 (cartes bento), 22 (feuilles), 999 (pills, dock).
- Bordures : 1 px `--line`. Ombres : `--sh`, `--sh-glow` sur l'accent.
- Cibles tactiles : ≥ 44 px.

## 4. Composants

| Classe | Rôle |
|---|---|
| `.wrap` / `header.top` / `nav#nav` | Coquille, dock flottant |
| `.bento` / `.span2` / `.card.hero` | Grille de l'écran Jour |
| `.kpi-lab` / `.kpi-val` / `.kpi-sub` | Indicateurs chiffrés |
| `.ring-box` / `.spark` | Anneau SVG, sparkline |
| `.card` / `.card.tight` / `.card.flat` | Surfaces |
| `.btn` / `.btn.pri` / `.btn.sm` / `.btn.gh` | Actions |
| `.seg` / `.pill` / `.chip` | Segments, badges |
| `.stat` / `.bar` / `.heat` | Stats, progression, heatmap |
| `.sheet` / `.grab` / `.sh-head` | Bottom sheet modale |
| `.coach-*` | Compagnon pixel art |
| `.ex-fig` | Bonhomme d'exercice (sprite) |

Icônes : `icon()` dans `js/01-core.js` génère un `<svg class="ic-svg">` inline. Ne pas utiliser d'emoji sauf 🔥 et 💎.

## 5. Motion

- Animations CSS dans `styles.css` ; `@keyframes countPop`, `exMove`, `bubblePop`, `coachNod`.
- JS : `animateCounts()` (count-up), `coachTalk()` ; tous deux court-circuités par `REDUCE()` (`prefers-reduced-motion`).
- Aucune animation n'est nécessaire à la compréhension.

## 6. Accessibilité

- `aria-label` généré automatiquement par `enhanceA11y()` pour les champs sans nom.
- Feuilles : focus trap + `inert` sur `#app`/`#coach` + retour de focus.
- `aria-pressed`, `aria-current`, `aria-live` sur les composants dynamiques.
- Contraste AA vérifié dans les deux thèmes ; textes essentiels ≥ 11 px.
