# Charte éditoriale — Everafter

## Ce que le site doit faire

1. **Informer** sans ambiguïté : où, quand, quelle tenue, comment venir.
2. **Accueillir** chaque invité là où il en est (de loin, de la famille, à Douala, curieux, pressé).
3. **Raconter** : le mariage est un film en six scènes, avec un début, une suite et un générique.
4. **Faire jouer** : indices, quiz, memory, pour attendre le grand jour.

## La voix

| On est | On n'est pas |
| --- | --- |
| Chaleureux, complice, un peu joueur | Solennel, guindé, administratif |
| Clair et concret (dates, lieux, étapes) | Vague (« bientôt », « plus d'infos à venir » sans date) |
| Respectueux des traditions, qui les explique | Folklorique, approximatif |
| Bref : une idée par phrase | Bavard |

- **Vouvoiement** partout : le public mêle aînés et amis, en France et au Cameroun.
- Le site parle au nom du couple (« les mariés », « nous » dans les messages du couple), jamais au nom de Lonside.
- Lonside Studio n'apparaît que dans sa signature (ouverture, générique).

## Le vocabulaire du film

Il structure le site et doit rester cohérent :

| Terme | Sens |
| --- | --- |
| Film | le site entier |
| Scène | une page (numérotée 01 à 06) |
| Plan | un bloc de contenu dans une scène |
| Bonus | un jeu |
| Scène suivante | la page proposée ensuite, selon le profil |
| Générique | le pied de page |

Les six scènes : 01 Le week-end · 02 Voyage · 03 Traditions · 04 Jeux · 05 Infos · 06 RSVP.

## Règles d'écriture

- Phrases de moins de 25 mots, paragraphes de 3 phrases au plus.
- Titres courts, sans point final. Une majuscule en début de titre seulement.
- Les boutons disent ce qui va se passer, à la 1re personne : « Je confirme ma présence », « Préparer mon voyage ».
- Les chiffres en chiffres : « 3 jours », « 30 jours », « 33 °C ». Dates : « 15 avril 2027 ».
- Typographie française : espace insécable avant `: ; ? !`, guillemets « », apostrophe typographique bienvenue.
- Une information non confirmée s'écrit « À confirmer », jamais une valeur inventée.
- Les termes culturels sont expliqués à leur première apparition (dot, ndop, yemba, Menoua).
- Santé, visa, sécurité : ton factuel, renvoyer vers les sources officielles, pas d'humour.

## Profils et promesses

| Profil (carte) | Promesse | Première scène |
| --- | --- | --- |
| Je viens de loin | Arriver serein à Douala | Voyage |
| Je suis de la famille | Vivre chaque rite en le comprenant | Traditions |
| Je suis à Douala | Savoir où et quand | Le week-end |
| Je suis curieux | Le film a des bonus | Jeux |
| Je réponds tout de suite | Deux minutes pour confirmer | RSVP |

## Jeux

- **Losanges** : chaque indice = une lettre + un fragment d'histoire d'une phrase, poétique mais vrai. Mot secret de 8 lettres par langue (`ENSEMBLE` / `TOGETHER`), le message révélé est écrit par les mariés.
- **Quiz** (`content/quiz.yaml`) : questions vérifiables, une seule bonne réponse, explication d'une phrase qui apprend quelque chose. Pas de question piège ni intime sans l'accord du couple.
- **Memory** : motifs inspirés du ndop, nommés simplement.

## Bilingue

- Le français est la langue de référence ; l'anglais est une adaptation, pas une traduction mot à mot.
- Chaque texte existe dans les deux langues, aux mêmes clés (`src/messages/fr.json` et `en.json`, blocs `fr:` / `en:` du YAML).
- Mot secret, noms de lieux et termes culturels (dot, ndop, yemba) : garder le terme d'origine et l'expliquer.

## Contenus attendus du client

Prénoms et initiales, dates exactes, lieux et horaires, tenues, hôtels, coordonnées de cadeaux, réponses de la FAQ, lexique yemba, déroulé de la dot, fragments d'histoire des losanges (facultatif), message derrière le mot secret, vidéo save the date, photos, modèle d'invitation.
