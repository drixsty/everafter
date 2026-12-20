# Everafter

Site de mariage interactif — Douala, avril 2027, trois jours (dot, mairie, église et soirée).
Une réalisation **Lonside Studio**.

Next.js 16 (App Router, Cache Components) · TypeScript strict · Tailwind CSS 4 · Supabase · next-intl (fr, en).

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

Découpage par fonctionnalité, et dans chaque fonctionnalité par couche. Les dépendances vont toujours vers le domaine.

```
src/
  app/[locale]/            routes uniquement (composition, aucune règle métier)
    (site)/                site public : accueil, programme, voyage, traditions, jeux, infos, rsvp
    admin/                 login + (protected)/ tableau de bord, réponses, places, invitations
    scan/  invitation/[token]/
  features/<feature>/
    domain/                règles pures, testées (aucun import React, Next ou Supabase)
    ports/                 interfaces dont l'application a besoin
    application/           cas d'usage : orchestrent domaine et ports
    infrastructure/        adaptateurs (Supabase, localStorage, qrcode)
    actions/               Server Actions : point d'entrée, validation zod, droits
    ui/                    composants
  shared/                  ui (design system), layout, lib, supabase (clients, types)
  i18n/  messages/         next-intl : routage, fr.json, en.json
  config/                  données du mariage, modèle d'invitation
supabase/                  migrations, seed, test de la migration
```

Principes appliqués :

- **S** — un fichier, une responsabilité (ex. `seating.ts` porte la règle de placement, `assign-seat.ts` l'orchestre, `supabase-seating-repository.ts` l'écrit).
- **O / L** — les jeux et la chasse s'étendent par des catalogues (`clue-catalog.ts`, `questions.ts`, `motifs`) sans toucher aux composants.
- **I** — ports étroits : `RsvpWriter`, `SeatingReader` / `SeatingWriter`, `InvitationIssuer` / `InvitationCatalog` / `InvitationLookup`.
- **D** — l'UI et les cas d'usage dépendent des ports ; Supabase, localStorage ou les Server Actions sont injectés (ex. `ClueProvider storage`, `createPassChecker({ verifier, roster, store })`).

Les règles critiques existent aux deux niveaux : dans le domaine TypeScript (retour immédiat à l'écran) et dans Postgres (garantie finale, contraintes et RLS).

## i18n

- `fr` par défaut, sans préfixe ; `en` sous `/en`. Détection de la langue du navigateur.
- Toutes les chaînes vivent dans `src/messages/*.json`, typées via `src/i18n/global.d.ts`.
- La langue est lue avec `next/root-params` (`initLocale()`), ce qui garde les layouts statiques avec Cache Components.
- Ajouter une langue : l'ajouter à `src/i18n/routing.ts` et créer `src/messages/<code>.json` (même structure, y compris `games.clues.secretWord` en 8 lettres).

## La patte Lonside Studio

- **Noir et blanc, une seule couleur** : comme dans la charte Studio où seule la couleur du produit filmé existe, ici seul ce qui appartient au couple est en indigo ndop (prénoms, indices trouvés, actions).
- **Cold open** à l'arrivée : carton « Lonside Studio présente », prénoms en Antonio, la Ligne, fondu au noir de 500 ms (CSS pur).
- **La Ligne** : un trait de 350 ms de gauche à droite sous chaque titre (`shared/ui/ligne.tsx`).
- **Chapitres et repères mono** (« Chapitre 02 », compte à rebours en timecode), Antonio + Inter + JetBrains Mono, grain fin.
- **Générique de fin** en pied de page, avec la signature « Les histoires derrière ce que l'on construit. »
- Courbe d'animation Studio : `cubic-bezier(0.16, 1, 0.3, 1)`, 200 à 350 ms ; `prefers-reduced-motion` respecté.

## Jeux

- **Chasse aux losanges** : 8 losanges cachés (un par chapitre et un dans le générique). Chacun révèle une lettre et un fragment d'histoire ; les lettres mélangées forment le mot secret (`ENSEMBLE` / `TOGETHER`). Progression gardée dans le navigateur.
- **Quiz des traditions** : 7 questions (machine à états pure).
- **Memory du ndop** : 6 paires de motifs.

## À compléter avec le client

Prénoms, initiales et dates (`src/config/wedding.ts` et la migration), lieux et heures, hôtels, coordonnées de cadeaux, réponses de la FAQ, lexique yemba, message caché derrière le mot secret (`games.clues.reward`), photos, modèle d'invitation.
