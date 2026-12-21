# Design — Everafter

## Direction artistique — Système Blobs unifié

Identité **épurée, lumineuse, moderne et tactile**, conçue mobile-first (zones pouce, safe-area, swipe tactile, cibles accessibles) puis déployée avec amplitude sur grand écran. **Lonside Studio** n'apparaît qu'en signature discrète dans le générique (`Credits`).

### Palette (`src/app/globals.css`)

| Rôle | Variable | Couleur | Usage |
| --- | --- | --- | --- |
| Fond galerie | `--color-cream` / `snow` | `#F9FAFB` | Fond principal de toutes les pages |
| Surface | `--color-paper` | `#FFFFFF` | Cartes, pilules actives, tiroirs flottants |
| Surface douce | `--color-ecru` | `#F1F3F6` | Sélecteurs, fonds d'icônes, reçus, cases décochées |
| Filet | `--color-line` | `#E8ECF1` | Séparations subtiles |
| Encre / Primaire | `--color-ink` / `ndop` | `#111318` | Titres, texte fort, boutons secondaires sombres |
| Texte courant | `--color-zinc` | `#555C68` | Paragraphes, descriptions |
| Texte discret | `--color-muted` | `#7B8492` | Métadonnées, kickers, repères |
| Accent principal | `--color-cobalt` | `#2755E6` | **RSVP**, état actif des timelines/menus, coches, liens d'action |
| Teinte cobalt | `--color-ndop-soft` | `#E5ECFC` | Survols doux, halos |
| Accent chaud | `--color-gold` | `#C76D45` | Terracotta (Programme, badges échéance/indices, `bronze: #9E4F2C`, `champagne: #F7ECE6`) |
| Accent ciel | `--color-slate-accent` | `#4C8EF7` | Infos |
| Validation | `--color-sage` | `#4B8A60` | Confirmation RSVP, Album |
| Erreur | `--color-terre` | `#C04438` | Erreurs de validation |
| Fond sombre | `--color-midnight` | `#0F1116` | Fond vidéo de l'accueil, voiles de modales/tiroirs |

### Typographie

- **Interface, titres et lecture** : **`Inter`** unifiée (`--font-display`, `--font-sans`, `--font-serif`). Plus de serif `Cormorant Garamond`.
- **Repères et compteurs** : `JetBrains Mono` (chiffres `tabular-nums`).
- **Signature Lonside Studio uniquement** : `Antonio` (`.signature`).

### Formes et matières

- **Boutons & badges** : pilules `rounded-full`.
- **Cartes** : coins doux `rounded-[24px]` (images intérieures `rounded-[16px]`), ombres aériennes (`.soft-shadow`, `.card-shadow`).
- **Champs** : `rounded-xl` (`TextField`, `TextAreaField` verrouillé `h-28 resize-none`). **`CheckField`** : case arrondie minimaliste (`rounded-[7px]`) **sans cadre externe**.
- **Tiroirs flottants** (dépôt photo & RSVP) : panneau détaché `sm:m-3 sm:h-[calc(100dvh-1.5rem)] sm:rounded-[28px]`, `bg-paper shadow-2xl ring-1 ring-ink/10`, fermeture par clic extérieur, `Échap` et bouton circulaire `×`.

## Écrans et parcours

1. **Accueil (`/`)** :
   - Vidéo `save-the-date.mp4` en fond continu (`absolute inset-0`, `-rotate-90`).
   - État fermé : dossier translucide scellé (`P·C`), **seul au centre** (pas de nom ni de timecode).
   - État ouvert (sans scroll) : prénoms **`Peter & Cindy`**, timeline de compte à rebours épurée (sans graduations, `rounded-[24px]`, date du mariage en pilule), fil courbe à bords dégradés portant **4 cartes suspendues** (*Notre histoire*, *Programme*, *Album photo*, *Infos*), puis barre basse : `Refermer`, `Lancer le parcours →` (secondaire) et **`Confirmer ma présence →`** (**cobalt**, action principale).
2. **Menu (`SceneMenu`)** :
   - Desktop : pilule discrète centrée au repos (`P·C · 5 segments · 0X · Chapitre`). Déployée **au survol** (état React `expanded`) en barre 5 chapitres + compteur d'indices + bouton **cobalt `Confirmer ma présence`**. Sans sélecteur `FR / EN` ni pastille de timecode.
   - Mobile : barre compacte 5 segments + tiroir photo `2×2 + 1` avec compteur d'indices et bouton **`Confirmer ma présence`**.
   - Figé pendant les transitions via `viewTransitionName: "scene-header"`.
3. **Pages intérieures (`/histoire`, `/programme`, `/album`, `/infos`, `/jeux`)** :
   - Gabarit pleine largeur unifié **sans colonne latérale gauche ni grand cadre blanc englobant** : `SceneHero` centré → contenu interactif directement sur `#F9FAFB` → barre statique `NextScene` → `Credits` (minimal, signature `Lonside Studio` unique + `LocaleSwitcher` + indice caché).
   - **`/histoire`** : timeline verticale pointillée à gauche + récit/citation cobalt/triptyque photo à droite.
   - **`/programme`** : timeline verticale pointillée à gauche + éventail de 3 cartes horizontales à droite (photo à gauche, infos à droite, CTA **cobalt `Confirmer ma présence →`**).
   - **`/album`** : 4 dossiers thématiques avec aperçus + transitions + tiroir flottant multi-photos (`max-w-xl`, jusqu'à 10 fichiers).
   - **`/infos`** : sélecteur en pilules centré (sans timeline) + FAQ accordéon fluide (`grid-rows-[0fr] ↔ [1fr]`).
   - **`/jeux`** : sélecteur en pilules centré (sans timeline ni barres horizontales cobalt), 3 jeux homogènes (*Indices*, *Quiz*, *Qui des deux ?*) avec CTA **`Joindre au RSVP →`**.
4. **Sidebar RSVP partagée (`RsvpDrawerProvider`)** :
   - Largeur `max-w-3xl` flottante à droite, en-tête pilules + échéance + losange `rsvp`, formulaire avec jours en 3 colonnes aérées (sans « Jour 1/2/3 »), bloc optionnel de réponses aux jeux jointes, et écran de **confirmation visuelle** (`RsvpSuccess` : badge vert sauge, message personnalisé, reçu récapitulatif et bouton `Fermer`).

## Mouvement et transitions

- **Courbes** : `--ease-soft` (`cubic-bezier(0.22, 1, 0.36, 1)`) et `--ease-studio`.
- **Accueil ↔ Chapitres** : `home-exit` / `home-enter` (fondu + zoom `0.985 ↔ 1.015`, fond `bg-midnight`).
- **Chapitre ↔ Chapitre** : `scene-forward` / `scene-back` (fondu + glissement `16px / 18px`, sans délai).
- **Tiroirs & modales** : `animate-drawer-in`, `animate-backdrop-in`, `animate-rise`, `animate-unfold`.
- **`prefers-reduced-motion`** : neutralise toutes les durées et délais d'animation.
