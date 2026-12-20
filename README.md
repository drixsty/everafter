# Everafter

Site de mariage interactif — Douala, avril 2027, trois jours (dot, mairie, église et soirée).
Le site se regarde **comme un film** : l'accueil fait défiler le save the date, l'invité choisit sa carte, et chaque page est une scène avec sa couleur, ses stickers et sa barre de lecture.
Signature **Lonside Studio**.

Next.js 16 (App Router, Cache Components, View Transitions) · TypeScript strict · Tailwind CSS 4 · Supabase · next-intl (fr, en).

> 🤖 Agent ou développeur qui arrive sur le projet : commencez par **[AGENTS.md](AGENTS.md)**.

| Document | Contenu |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Contexte complet, règles, pièges, où modifier quoi, reste à faire |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Architecture technique, couches, cache, transitions, données |
| [docs/DESIGN.md](docs/DESIGN.md) | Direction artistique, couleurs, typo, mouvement, signature Lonside |
| [docs/CHARTE-EDITORIALE.md](docs/CHARTE-EDITORIALE.md) | Ton, vocabulaire du film, règles d'écriture, bilingue |

## Contenus éditables sans coder

- `content/quiz.yaml` : questions du quiz (fr/en), validées au build.
- `src/config/wedding.ts` : prénoms, dates, échéance RSVP, vidéo.
- `src/messages/fr.json` / `en.json` : tous les textes.
- `public/media/save-the-date.mp4` + `.jpg` : vidéo de fond de l'accueil (démo à remplacer).

## Démarrer

```bash
npm install
cp .env.example .env.local   # renseigner Supabase et l'URL du site
npm run dev
```

Sans Supabase, le site public fonctionne entièrement (contenus, indices, quiz, memory).
Le RSVP, l'administration et le scan affichent un message tant que les variables manquent.
Les variables `NEXT_PUBLIC_*` doivent être présentes **au moment du build**.

| Script | Rôle |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run typecheck` · `npm run lint` | TypeScript, ESLint |
| `npm test` | Tests unitaires du domaine (Vitest) |
| `npm run test:db` | Migration exécutée sur un Postgres embarqué (PGlite) : RLS, rôles, invitations, scans |
| `npm run db:start` · `db:reset` · `db:types` | Supabase local (CLI) |

## Supabase

1. Créer le projet, puis appliquer `supabase/migrations/` (`supabase db push`, ou coller le SQL dans l'éditeur).
2. Créer les comptes de l'équipe dans *Authentication*, puis leur donner un rôle :
   ```sql
   insert into public.staff (user_id, role) values ('<uuid>', 'admin');    -- mariés, organisateurs
   insert into public.staff (user_id, role) values ('<uuid>', 'security'); -- agents à l'entrée
   ```
3. Les dates réelles des trois jours se règlent dans `supabase/migrations` (table `wedding_days`) **et** dans `src/config/wedding.ts`.

Toutes les écritures sensibles passent par des fonctions SQL `security definer` :

| Fonction | Qui | Rôle |
| --- | --- | --- |
| `submit_rsvp` | public | Crée la réponse en attente, l'invité ne lit rien |
| `issue_invitation` | admin | Vérifie validation, présence et place ; annule l'ancienne ; jeton aléatoire de 24 octets |
| `get_invitation` | public | Lit une invitation avec son jeton exact |
| `redeem_invitation` | admin, sécurité | Verrouille la ligne : `ok`, `duplicate`, `wrong_day`, `revoked`, `unknown` |
| `day_roster` | admin, sécurité | Liste du jour pour le mode hors ligne (empreintes SHA-256 seulement) |

## Parcours

- **Invité** : RSVP → validation par l'admin → invitation nominative (QR code de l'URL `/invitation/<jeton>`) envoyée par WhatsApp.
- **Admin** (`/admin`) : tableau de bord, réponses (valider / décliner), places par jour, génération et envoi des invitations.
- **Sécurité** (`/scan`) : caméra (jsQR) ou saisie manuelle. Hors ligne, le téléphone vérifie sur la liste du jour chargée à l'avance et met les scans en file ; ils sont rejoués dès le retour du réseau.
- **Modèle d'invitation du client** : déposer le visuel dans `public/` et régler les zones dans `src/config/invitation-template.ts`.

## Architecture

Voir [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
