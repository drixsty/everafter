# Everafter

Site de mariage interactif pour **Peter & Cindy** — Douala, avril 2027, trois jours (la dot, la mairie, l'église et la soirée).
L'expérience s'ouvre comme un **dossier scellé** sur la vidéo save the date en boucle, révèle **4 cartes suspendues** menant à **5 chapitres** (*Histoire*, *Programme*, *Album*, *Infos*, *Jeux*), et propose une **sidebar RSVP partagée** accessible partout sans quitter la page en cours.
Signature **Lonside Studio**.

Next.js 16 (App Router, Cache Components, View Transitions) · TypeScript strict · Tailwind CSS 4 · Supabase · next-intl (fr, en).

> Agent ou développeur qui arrive sur le projet : commencez par **[AGENTS.md](AGENTS.md)** (inclus automatiquement via [CLAUDE.md](CLAUDE.md)).

| Document | Contenu |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Contexte complet, directives UI/produit, pièges Next.js 16, où modifier quoi, reste à faire |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Architecture technique, couches, sidebar RSVP, jeux persistés, cache, transitions, base de données |
| [docs/DESIGN.md](docs/DESIGN.md) | Direction artistique Blobs, palette, typographie Inter, composants, mouvements, signature Lonside |
| [docs/CHARTE-EDITORIALE.md](docs/CHARTE-EDITORIALE.md) | Ton, vouvoiement, chapitres, règles d'écriture, bilingue fr/en |

## Contenus éditables sans coder

- `content/wedding.yaml` : prénoms, initiales, ville, dates, lieux, tenues, échéance RSVP, vidéo, nom et lien du studio (fr/en), validés au build.
- `content/quiz.yaml` : questions du quiz des traditions (fr/en), validées au build.
- `content/who-is-who.yaml` : questions du jeu « Qui des deux ? » (fr/en), validées au build.
- `content/clues.yaml` : mot secret, message de récompense et textes des 8 losanges (fr/en), validés au build.
- `src/config/wedding.ts` : prénoms (`Peter & Cindy`), dates, échéance RSVP, vidéo.
- `src/messages/fr.json` / `en.json` : tous les textes (clés identiques dans les deux langues).
- `public/media/save-the-date.mp4` : vidéo de fond de l'accueil (en boucle, pivotée à `-rotate-90` tant que le fichier source reste vertical ; à compresser vers 5–15 Mo avant mise en ligne).

## Démarrer

```bash
npm install
cp .env.example .env.local   # renseigner Supabase et l'URL du site
npm run dev
```

Sans Supabase, le site public fonctionne (contenus, indices, quiz, « Qui des deux ? », sauvegarde locale des réponses aux jeux).
L'envoi RSVP, le dépôt/modération d'album, l'administration et le scan affichent un message tant que les variables manquent.
Les variables `NEXT_PUBLIC_*` doivent être présentes **au moment du build**.

| Script | Rôle |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run typecheck` · `npm run lint` | TypeScript, ESLint |
| `npm test` | Tests unitaires, applicatifs, UI/UX et parité i18n (Vitest — 25 fichiers / 104 tests) |
| `npm run test:db` | 3 migrations exécutées sur Postgres embarqué (PGlite — 31 vérifications RLS, rôles, album, jeux, invitations, scans) |
| `npm run db:start` · `db:reset` · `db:types` | Supabase local (CLI) |

## Supabase

1. Créer le projet, puis appliquer **toutes** les migrations dans l'ordre (`supabase db push`, ou coller le SQL dans l'éditeur) :
   - `supabase/migrations/20261220000000_init.sql`
   - `supabase/migrations/20261220010000_album.sql`
   - `supabase/migrations/20261221000000_rsvp_game_answers.sql`
2. Créer les comptes de l'équipe dans *Authentication*, puis leur donner un rôle :
   ```sql
   insert into public.staff (user_id, role) values ('<uuid>', 'admin');    -- mariés, organisateurs
   insert into public.staff (user_id, role) values ('<uuid>', 'security'); -- agents à l'entrée
   ```
3. Les dates réelles des trois jours se règlent dans `supabase/migrations` (table `wedding_days`) **et** dans `src/config/wedding.ts`.

Toutes les écritures sensibles passent par des fonctions SQL `security definer` :

| Fonction | Qui | Rôle |
| --- | --- | --- |
| `submit_rsvp` | public | Crée la réponse en attente (avec `p_game_answers` optionnel), l'invité ne lit rien |
| `submit_album_photo` | public | Dépose une photo invitée en attente de modération |
| `list_public_album_photos` | public | Liste uniquement les photos rendues visibles par l'admin |
| `issue_invitation` | admin | Vérifie validation, présence et place ; annule l'ancienne ; jeton aléatoire de 24 octets |
| `get_invitation` | public | Lit une invitation avec son jeton exact |
| `redeem_invitation` | admin, sécurité | Verrouille la ligne : `ok`, `duplicate`, `wrong_day`, `revoked`, `unknown` |
| `day_roster` | admin, sécurité | Liste du jour pour le mode hors ligne (empreintes SHA-256 seulement) |

## Parcours

- **Invité** : découverte du site (4 cartes sur l'accueil, 5 chapitres) → jeux optionnels (score du quiz & pronostics « Qui des deux ? » sauvegardés localement) → **sidebar RSVP partagée** (sans page `/rsvp`) avec confirmation visuelle récapitulative → validation admin → invitation nominative avec QR code (`/invitation/<jeton>`) envoyée par WhatsApp.
- **Album participatif** (`/album`) : 4 dossiers thématiques (*Le couple*, *Traditions*, *Détails*, *Invités*), vide par défaut, avec dépôt multi-photos (jusqu'à 10 fichiers par envoi) dans une sidebar flottante.
- **Admin** (`/admin`) : tableau de bord, réponses RSVP (avec badges de quiz et pronostics « Qui des deux ? »), modération de l'album, places par jour, génération et envoi des invitations.
- **Sécurité** (`/scan`) : caméra (jsQR) ou saisie manuelle. Hors ligne, le téléphone vérifie sur la liste du jour chargée à l'avance et met les scans en file ; ils sont rejoués dès le retour du réseau.
- **Modèle d'invitation du client** : déposer le visuel dans `public/invitation/` et régler les zones dans `src/config/invitation-template.ts`.

## Architecture

Voir [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
