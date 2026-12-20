# Design — Everafter

## L'idée

**Un film qu'on regarde à son rythme.** L'accueil est l'écran-titre : le save the date défile, l'invité choisit sa carte et le film démarre à l'endroit qui lui ressemble. Chaque page est une **scène** numérotée, avec sa couleur et son sticker. On passe de l'une à l'autre comme on change de plan : la carte s'agrandit pour devenir l'en-tête de la scène, les pages glissent dans le sens du récit, la barre de lecture avance avec le défilement.

L'univers est **coloré, joueur et chaleureux** : papier crème quadrillé, cartes aux couleurs vives cernées d'encre, stickers dessinés à la main. Il évoque la fête plutôt que le faire-part figé.

## La signature Lonside Studio

Le site n'est pas aux couleurs de Lonside. La marque y apparaît comme une **signature d'auteur**, reconnaissable mais discrète, à cinq endroits :

| Élément | Où | Code |
| --- | --- | --- |
| Ouverture « cold open » : écran noir, « Lonside Studio présente », prénoms en Antonio, la Ligne, fondu au noir 500 ms | 1re visite de la session | `studio/ui/cold-open.tsx` |
| Repères en timecode JetBrains Mono (« SCÈNE 02 », « 02:30 », « PLAN 03 ») | partout | `.label-mono` |
| La Ligne : trait qui se trace en 350 ms de gauche à droite | ouverture, générique | `shared/ui/ligne.tsx` |
| Barre de lecture : la page se lit comme un plan | bas de chaque scène | `journey/ui/player-bar.tsx` |
| Générique de fin : noir, Antonio, « Les histoires derrière ce que l'on construit. » | pied de page | `studio/ui/credits.tsx` |

Règle : **Antonio et le noir pleine page sont réservés à la signature.** Ne pas les utiliser ailleurs.

## Couleurs

| Token | Valeur | Usage |
| --- | --- | --- |
| `cream` | `#FBF6EA` | fond du site, papier quadrillé |
| `paper` | `#FFFDF7` | cartes, champs, menu |
| `grid` | `#ECE4D2` | lignes du quadrillage |
| `ink` | `#1A1714` | texte, contours (2 px), boutons principaux |
| `zinc` / `muted` | `#4A443D` / `#7A7268` | texte secondaire, repères |
| `coral` | `#FF7A59` | scène 01 · Le week-end |
| `sky` | `#36C2F0` | scène 02 · Voyage |
| `sun` | `#F7B72A` | scène 03 · Traditions, succès, sélection |
| `bubble` | `#FFA6D2` | scène 04 · Jeux |
| `lilac` | `#B9A6FF` | scène 05 · Infos |
| `leaf` | `#47C37E` | scène 06 · RSVP, bonne réponse |
| `ndop` / `ndop-soft` | `#233A7A` / `#C9D3E3` | héritage bamiléké : prénoms, bandeau ndop, révélation d'indice |
| `terre` | `#D9482B` | erreurs, échéances |

Chaque scène garde sa couleur partout : menu, carte d'accueil, bande de film, en-tête, barre de lecture, carte « scène suivante ». La table de correspondance est dans `journey/ui/scene-color.ts`.

## Typographie

| Rôle | Police | Classe |
| --- | --- | --- |
| Titres | Bricolage Grotesque 700, interlettrage −3 % | `.title-display` |
| Texte | Inter 400–600 | défaut |
| Prénoms du couple | Cormorant Garamond 500 | `font-serif` |
| Repères, timecodes | JetBrains Mono, capitales, +14 % | `.label-mono` |
| Signature Studio | Antonio 700, capitales | `.signature` |

Polices auto-hébergées via `@fontsource` (aucun appel à Google Fonts).

## Formes

- Contours d'encre **2 px** sur tout ce qui est cliquable ou carte.
- Rayons : 9999 (pilules : menu, boutons, badges), 28–36 px (cartes, sections), 16 px (champs, options).
- Ombre unique `.card-shadow` pour ce qui « flotte » (menu, cartes d'accueil, en-têtes).
- Stickers : SVG originaux, trait d'encre 3 px, extrémités arrondies, petits visages. Jamais de personnage ou de marque existante.

## Mouvement

| Moment | Animation | Durée |
| --- | --- | --- |
| Arrivée des cartes | distribution depuis le bas, en cascade | 700 ms, rebond, +90 ms par carte |
| Survol d'une carte | se soulève, se redresse, s'incline sous le pointeur (3D) | 500 ms rebond |
| Clic sur une carte | morph de la carte vers l'en-tête de scène | 520 ms |
| Changement de scène | sortie 180 ms (glisse + flou), entrée 420 ms | `scene-forward` / `scene-back` |
| Défilement | sections qui montent à l'entrée dans l'écran | CSS `animation-timeline: view()` |
| Stickers | flottement lent | 6 s en boucle |

Courbes : `--ease-studio` `cubic-bezier(0.16, 1, 0.3, 1)` (Lonside), `--ease-bounce` `cubic-bezier(0.34, 1.56, 0.64, 1)` (joueur).
`prefers-reduced-motion` : tout est ramené à 1 ms et la vidéo est mise en pause.

## Accueil

1. Ouverture Studio (1re visite).
2. Vidéo save the date en fond (muette, en boucle, bouton pause), voilée de crème et de quadrillage pour la lisibilité.
3. Pilule « Save the date », titre, prénoms, chapeau, deux boutons, compte à rebours.
4. **L'éventail de cartes** (5 profils) : en arc sur ordinateur, carrousel au pouce sur mobile.
5. **La bande de film** : les 6 scènes sur une pellicule perforée, défilable.
6. L'invitation à la chasse aux losanges.

## Pages enfants (gabarit `Scene`)

En-tête coloré (pastille « SCÈNE 0X », titre, chapeau, sticker flottant) → plans numérotés (`Section` avec « PLAN 0X ») → carte « scène suivante » → barre de lecture fixe. Le menu pilule est partagé par toutes les scènes (feuille de cartes colorées sur mobile).

## Vidéo save the date

- Fichiers : `public/media/save-the-date.mp4` et `save-the-date.jpg` (affiche). La vidéo fournie est une démo générée ; la remplacer par celle du client, mêmes noms.
- Format conseillé : MP4 H.264, 1280×720 ou 1920×1080, 8 à 20 s, sans son, moins de 4 Mo, boucle propre.
- Le texte de la vidéo n'est pas nécessaire : le site superpose déjà le titre.

## Accessibilité

- Contrastes : texte encre sur couleurs de scène (toutes ≥ 4,5:1 avec `ink`).
- Navigation clavier complète, focus visible, lien « Aller au contenu ».
- La vidéo est décorative (`aria-hidden`), son bouton pause reste accessible.
- Barre de lecture exposée comme `progressbar` avec timecode lisible.
- Tout fonctionne sans View Transitions et sans `animation-timeline` (dégradation silencieuse).
