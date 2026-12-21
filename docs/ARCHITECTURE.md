# Architecture technique — Everafter

## Pile

| Brique | Choix | Notes |
| --- | --- | --- |
| Framework | Next.js 16 (App Router) | `cacheComponents` + `partialPrefetching` activés ; `proxy.ts` remplace `middleware.ts` |
| Langage | TypeScript strict | Aucun `any` ; types de base dans `src/shared/supabase/database.types.ts` |
| Style | Tailwind CSS 4 | Tokens dans `src/app/globals.css` (`@theme`), pas de fichier de config Tailwind ; `cn.ts` utilise `clsx` seul |
| Données | Supabase (Postgres, Auth, RLS, Storage) | Écritures sensibles via fonctions SQL `security definer` |
| i18n | next-intl 4 | `fr` (défaut, sans préfixe) et `en` (`/en`) |
| Validation | zod 4 | Formulaires, Server Actions, réponses aux jeux, `content/*.yaml` |
| Contenu éditable | YAML (`content/`) | Quiz ; lu au build, mis en cache (`"use cache"`) |
| Transitions | React 19.3 `<ViewTransition>` | Transition dédiée accueil (`home-exit`/`home-enter`) et glissement entre chapitres (`scene-forward`/`scene-back`) |
| Tests | Vitest (domaine) + PGlite (SQL) | `npm test` (8 fichiers / 38 tests), `npm run test:db` |

## Arborescence

```
content/wedding.yaml         mariés, ville, dates, lieux, tenues, lien studio (fr/en), validés au build
content/quiz.yaml            questions du quiz (fr/en), validées au build
content/who-is-who.yaml      questions « Qui des deux ? » (fr/en), validées au build
content/clues.yaml           mot secret, récompense et 8 indices (fr/en), validés au build
public/media/                vidéo save-the-date.mp4 + visuels de cartes (save-the-date.jpg supprimé)
supabase/
  migrations/
    20261220000000_init.sql             schéma initial, RLS, fonctions
    20261220010000_album.sql            album participatif et modération
    20261221000000_rsvp_game_answers.sql colonne guests.game_answers + submit_rsvp(11 args)
  seed.sql                   données de démo locales
  tests/migration.test.mjs   migration rejouée sur PGlite
src/
  proxy.ts                   langue (next-intl) puis rafraîchissement de session Supabase
  app/[locale]/
    layout.tsx               racine : polices (Inter, JetBrains Mono, Antonio), NextIntlClientProvider
    (site)/                  le site : layout (SceneMenu, RsvpDrawerProvider, ClueProvider, JourneyProvider)
                             pages : /, /histoire, /programme, /album, /infos, /jeux, /voyage, /traditions
                             (aucune page /rsvp : sidebar partagée uniquement)
    admin/                   login + (protected)/ tableau de bord, réponses, album, places, invitations
    scan/                    contrôle à l'entrée
    invitation/[token]/      invitation nominative (instant = false : propre à chaque invité)
  features/<feature>/        un dossier par fonctionnalité (voir ci-dessous)
  shared/                    ui (Button, CheckField, TextField, TextAreaField…), layout, lib, supabase
  i18n/                      routing, request, navigation, init-page (root params)
  messages/                  fr.json, en.json
  config/                    wedding.ts (couple Peter & Cindy, dates, vidéo), invitation-template.ts
```

## Les fonctionnalités

| Feature | Rôle | Points d'entrée |
| --- | --- | --- |
| `journey` | Navigation 5 chapitres, profils (4 cartes d'accueil), menu hover React, transition `SceneLink` (`href="/rsvp"` → `<button>` ouvrant le tiroir) | `domain/scenes.ts`, `domain/roles.ts`, `ui/scene.tsx`, `ui/scene-menu.tsx`, `ui/scene-link.tsx` |
| `home` | Accueil : vidéo continue (`absolute inset-0`), dossier translucide scellé, 4 cartes badges suspendues sur fil dégradé | `ui/folder-deck.tsx`, `ui/role-card.tsx` |
| `story` | Récit des mariés : timeline verticale pointillée + triptyque photo | `ui/story-viewer.tsx` |
| `wedding` | Configuration YAML du mariage (`couple`, `dates`, `lieux`, `studio`), compte à rebours, programme en éventail | `domain/wedding-schema.ts`, `infrastructure/yaml-wedding-source.ts`, `ui/wedding-provider.tsx`, `ui/programme-viewer.tsx` |
| `album` | Galerie 4 dossiers thématiques + sidebar flottante multi-photos (`max-w-xl`, jusqu'à 10 fichiers) + modération admin | `domain/album-photo.ts`, `actions/album-actions.ts`, `ui/photo-album.tsx`, `ui/guest-upload-form.tsx` |
| `infos` | Onglets en pilules (*Pratique & FAQ* accordéon CSS fluide, *Voyage*, *Traditions*) | `ui/infos-tabs.tsx` |
| `clues` | Chasse aux 8 losanges ndop pilotée par `content/clues.yaml` (modale portalisée via `createPortal`) et mot secret | `domain/clues-schema.ts`, `infrastructure/yaml-clues-source.ts`, `ui/hidden-clue.tsx`, `ui/clue-reveal.tsx` |
| `games` | Persistance locale partagée des réponses aux jeux (`everafter.gameAnswers` + événement `everafter:games-updated`) | `domain/game-answers.ts`, `infrastructure/local-game-storage.ts`, `ui/games-tabs.tsx` |
| `games/quiz` | Quiz piloté par `content/quiz.yaml` (démarre direct Q1, sauvegarde le score pour le RSVP) | `domain/quiz-schema.ts`, `infrastructure/yaml-quiz-source.ts`, `ui/quiz-game.tsx` |
| `games/who-is-who` | Jeu « Qui des deux ? » piloté par `content/who-is-who.yaml` (Peter / Cindy / Les deux) — remplace l'ancien memory ndop | `domain/who-is-who-schema.ts`, `infrastructure/yaml-who-is-who-source.ts`, `ui/who-is-who-game.tsx` |
| `rsvp` | Sidebar flottante partagée (`max-w-3xl`), formulaire (avec réponses aux jeux jointes optionnelles), validation zod, confirmation visuelle avec reçu | `domain/rsvp.ts`, `actions/submit-rsvp-action.ts`, `ui/rsvp-drawer.tsx`, `ui/rsvp-form.tsx`, `ui/rsvp-success.tsx` |
| `guests` | Validation des réponses (admin) + affichage du score quiz et des pronostics « Qui des deux ? » | `ports/guest-directory.ts`, `ui/guest-list.tsx` |
| `seating` | Plan de table (jour 3 uniquement) | `domain/seating.ts` |
| `invitations` | Jeton, QR code, modèle client, WhatsApp | `application/issue-invitation.ts` |
| `access-control` | Scan en ligne et hors ligne | `application/pass-checker.ts` |
| `staff` | Rôles et garde d'accès | `application/require-access.ts` |
| `studio` | Signature Lonside : générique minimal, grain, bandeau ndop | `ui/credits.tsx`, `ui/grain.tsx` |

## Couches dans une feature

```
domain/          règles pures et testées. Aucun import de React, Next, Supabase ou du navigateur.
ports/           interfaces dont l'application a besoin (ce qui est attendu, pas comment).
application/     cas d'usage : orchestrent domaine + ports, renvoient un Result.
infrastructure/  adaptateurs : Supabase, localStorage, qrcode, fichiers YAML. Marqués "server-only" côté serveur.
actions/         Server Actions : point d'entrée réseau, validation zod, contrôle des droits.
ui/              composants React. Serveur par défaut ; "use client" seulement si nécessaire.
```

Règle de dépendance : `ui → actions/application → domain ← infrastructure (via ports)`. Le domaine ne dépend de rien.

### SOLID, concrètement

- **S** : un fichier = une responsabilité. Ex. `seating.ts` (règle), `assign-seat.ts` (orchestration), `supabase-seating-repository.ts` (écriture), `assign-seat-form.tsx` (saisie).
- **O** : extension par registres sans modifier le code consommateur (`scenes`, `roles`, `content/clues.yaml`, `content/who-is-who.yaml`, `content/quiz.yaml`).
- **L** : toute implémentation d'un port est substituable (ex. `memoryStore` dans les tests du scan).
- **I** : ports étroits (`RsvpWriter`, `SeatingReader`/`SeatingWriter`, `InvitationIssuer`/`InvitationCatalog`/`InvitationLookup`).
- **D** : injection des dépendances (`submitRsvp(writer)`, `createPassChecker(...)`, `ClueProvider storage`, `JourneyProvider storage`).

## Rendu et cache (Next.js 16)

- **Langue** : lue via `next/root-params` dans `initLocale()` (jamais `await params` dans un layout) → layouts statiques, App Shell préservé.
- **Pages publiques** : 100 % statiques (prérendu fr + en, **51/51 pages**).
- **Pages privées** : chaque page porte sa propre frontière `<Suspense>` (`AdminBoundary`), car les pages sont rendues en parallèle de leur layout.
- **Invitation** : `export const instant = false` : la page dépend entièrement du jeton.
- **Quiz** : `yamlQuizSource.load()` utilise `"use cache"` + `cacheLife("max")` : modifier le YAML puis redéployer.

## Navigation, sidebar RSVP et transitions

1. **`SceneLink`** :
   - Pour les 5 chapitres (`/histoire`, `/programme`, `/album`, `/infos`, `/jeux`) et `/` : `<Link>` de `next-intl` avec `transitionTypes` (`scene-forward` / `scene-back`).
   - Pour `href="/rsvp"` : rend un **`<button type="button" aria-haspopup="dialog">`** qui appelle `useRsvpDrawer().open()` — aucun `<Link>` mort ni prefetch 404.
2. **`SceneMenu`** :
   - État React `expanded` (`onMouseEnter` / `onMouseLeave`, plus `onFocus` uniquement sur `:focus-visible` et `onBlur`) pour éviter les pertes de `:hover` après navigation.
   - `style={{ viewTransitionName: "scene-header" }}` avec `animation: none; z-index: 40` dans `globals.css` afin que le menu reste figé pendant toute transition.
3. **Transitions `<ViewTransition>`** (`src/app/globals.css`) :
   - **Accueil (`/` → chapitre et retour)** : `home-exit` / `home-enter` (fondu + léger zoom `0.985 ↔ 1.015`, fond vidéo en `absolute inset-0` sur `bg-midnight`).
   - **Chapitre ↔ chapitre** : `scene-forward` / `scene-back` (fondu + glissement `16px`/`18px`, **sans délai** pour éviter tout flash).
   - L'ancien `morph` carte → en-tête a été supprimé (incompatible avec les en-têtes centrés sans carte photo).
4. **`NextScene`** : suit l'ordre de `roles.ts` (ou `defaultPath`) et affiche à la fin (*Jeux*) `← Accueil` ainsi que le bouton cobalt `Confirmer ma présence →`.

Sans support navigateur des View Transitions, la navigation fonctionne normalement, sans animation. `prefers-reduced-motion` coupe toutes les animations.

## Données (Supabase)

| Table | Contenu | Lecture | Écriture |
| --- | --- | --- | --- |
| `wedding_days` | 3 jours, plan de table oui/non | tous | migration |
| `guests` + `guest_days` | réponses RSVP + `game_answers jsonb` | admin | `submit_rsvp` (public, 11 args), update admin |
| `album_photos` | galerie participative + modération | public (`list_public_album_photos`) / admin | `submit_album_photo` (public), CRUD admin |
| `venue_tables`, `seat_assignments` | plan de table | staff / admin | admin (trigger de capacité) |
| `invitations` | jeton + empreinte SHA-256 | admin | `issue_invitation` |
| `scans` | historique des passages | staff | `redeem_invitation` (verrou de ligne) |
| `staff` | rôle `admin` / `security` | soi-même | SQL manuel |

Le QR code encode l'URL `/invitation/<jeton>` ; le jeton (24 octets aléatoires) ne contient aucune donnée. Hors ligne, le téléphone de la sécurité ne stocke que les empreintes.

## Stockage navigateur

| Clé | Contenu |
| --- | --- |
| `everafter:role:v1` | carte choisie à l'accueil |
| `everafter:clues:v1` | losanges trouvés |
| `everafter.gameAnswers` | score du quiz et pronostics « Qui des deux ? » (événement `everafter:games-updated`) |
| `everafter:roster:<jour>`, `everafter:pending-scans` | scan hors ligne |

## Ajouter…

- **Un chapitre** : clé dans `sceneKeys`, entrée dans `scenes`, page sous `(site)/`, textes `nav.<clé>` + `journey.taglines.<clé>`, l'ajouter aux `path` de `roles.ts` (le test le vérifie).
- **Une carte d'accueil** : `roleIds` + `roles` (scène de départ unique), textes `journey.roles.<id>`, ajuster `hangingStyles` dans `role-card.tsx` et le nombre de colonnes dans `folder-deck.tsx`.
- **Une question de quiz** : `content/quiz.yaml` (voir l'en-tête du fichier).
- **Une question « Qui des deux ? »** : `content/who-is-who.yaml` (voir l'en-tête du fichier).
- **Un indice ou le mot secret des losanges** : `content/clues.yaml` (voir l'en-tête du fichier).
- **Une langue** : `i18n/routing.ts`, `messages/<code>.json`, bloc `<code>:` dans chaque question YAML et dans `quiz-schema.ts`.

## Commandes

```bash
npm run dev          # développement
npx next typegen     # à lancer après ajout/suppression de route avant tsc
npm run build        # build de production (valide aussi le YAML et le prérendu)
npm run typecheck    # TypeScript
npm run lint         # ESLint
npm test             # Vitest : domaine + YAML (8 fichiers / 38 tests)
npm run test:db      # migrations SQL sur PGlite (bug de chemin Windows connu)
```
