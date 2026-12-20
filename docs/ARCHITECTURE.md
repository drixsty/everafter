# Architecture technique — Everafter

## Pile

| Brique | Choix | Notes |
| --- | --- | --- |
| Framework | Next.js 16 (App Router) | `cacheComponents` + `partialPrefetching` activés ; `proxy.ts` remplace `middleware.ts` |
| Langage | TypeScript strict | Aucun `any` ; types de base dans `shared/supabase/database.types.ts` |
| Style | Tailwind CSS 4 | Tokens dans `src/app/globals.css` (`@theme`), pas de fichier de config Tailwind |
| Données | Supabase (Postgres, Auth, RLS) | Écritures sensibles via fonctions SQL `security definer` |
| i18n | next-intl 4 | `fr` (défaut, sans préfixe) et `en` (`/en`) |
| Validation | zod 4 | Formulaires, Server Actions, `content/quiz.yaml` |
| Contenu éditable | YAML (`content/`) | Quiz ; lu au build, mis en cache (`"use cache"`) |
| Transitions | React 19.3 `<ViewTransition>` | Morph carte → scène, glissement directionnel |
| Tests | Vitest (domaine) + PGlite (SQL) | `npm test`, `npm run test:db` |

## Arborescence

```
content/quiz.yaml            questions du quiz (fr/en), validées au build
public/media/                vidéo save the date + affiche
supabase/
  migrations/                schéma, RLS, fonctions
  seed.sql                   données de démo locales
  tests/migration.test.mjs   migration rejouée sur PGlite (22 vérifications)
src/
  proxy.ts                   langue (next-intl) puis rafraîchissement de session Supabase
  app/[locale]/
    layout.tsx               racine : polices, NextIntlClientProvider
    (site)/                  le film : layout (menu partagé, générique) + 7 pages
    admin/                   login + (protected)/ tableau de bord, réponses, places, invitations
    scan/                    contrôle à l'entrée
    invitation/[token]/      invitation nominative (instant = false : propre à chaque invité)
  features/<feature>/        un dossier par fonctionnalité (voir ci-dessous)
  shared/                    ui (boutons, champs, section…), layout, lib, supabase
  i18n/                      routing, request, navigation, init-page (root params)
  messages/                  fr.json, en.json
  config/                    wedding.ts (couple, dates, vidéo), invitation-template.ts
```

## Les fonctionnalités

| Feature | Rôle | Points d'entrée |
| --- | --- | --- |
| `journey` | Le film : scènes, profils, parcours, menu, barre de lecture, stickers | `domain/scenes.ts`, `domain/roles.ts`, `ui/scene.tsx` |
| `home` | Accueil : vidéo, éventail de cartes, bande de film | `ui/role-deck.tsx`, `ui/film-strip.tsx` |
| `clues` | Chasse aux 8 losanges et mot secret | `domain/clue-catalog.ts`, `ui/hidden-clue.tsx` |
| `games/quiz` | Quiz piloté par `content/quiz.yaml` | `domain/quiz-schema.ts`, `infrastructure/yaml-quiz-source.ts` |
| `games/memory` | Memory des motifs ndop | `domain/memory.ts` |
| `voyage` | Carnet de voyage à cocher | `ui/travel-checklist.tsx` |
| `wedding` | Jours, compte à rebours | `domain/wedding-day.ts` |
| `rsvp` | Formulaire et cas d'usage | `application/submit-rsvp.ts` |
| `guests` | Validation des réponses (admin) | `ports/guest-directory.ts` |
| `seating` | Plan de table | `domain/seating.ts` |
| `invitations` | Jeton, QR code, modèle client, WhatsApp | `application/issue-invitation.ts` |
| `access-control` | Scan en ligne et hors ligne | `application/pass-checker.ts` |
| `staff` | Rôles et garde d'accès | `application/require-access.ts` |
| `studio` | Signature Lonside : ouverture, générique, grain, bandeau ndop | `ui/cold-open.tsx`, `ui/credits.tsx` |

## Couches dans une feature

```
domain/          règles pures et testées. Aucun import de React, Next, Supabase ou du navigateur.
ports/           interfaces dont l'application a besoin (ce qui est attendu, pas comment).
application/     cas d'usage : orchestrent domaine + ports, renvoient un Result.
infrastructure/  adaptateurs : Supabase, localStorage, qrcode, fichiers YAML. Marqués "server-only" côté serveur.
actions/         Server Actions : point d'entrée réseau, validation zod, contrôle des droits.
ui/              composants React. Les serveurs par défaut ; "use client" seulement si nécessaire.
```

Règle de dépendance : `ui → actions/application → domain ← infrastructure (via ports)`. Le domaine ne dépend de rien.

### SOLID, concrètement

- **S** : un fichier = une responsabilité. Ex. `seating.ts` (règle), `assign-seat.ts` (orchestration), `supabase-seating-repository.ts` (écriture), `assign-seat-form.tsx` (saisie).
- **O** : on étend par des registres sans toucher au code qui les lit : `scenes`, `roles`, `clueCatalog`, `Sticker` (registre), `content/quiz.yaml`.
- **L** : toute implémentation d'un port est substituable (ex. `memoryStore` dans les tests du scan remplace `localOfflineStore`).
- **I** : ports étroits (`RsvpWriter`, `SeatingReader`/`SeatingWriter`, `InvitationIssuer`/`InvitationCatalog`/`InvitationLookup`).
- **D** : les cas d'usage reçoivent leurs dépendances (`submitRsvp(writer)`, `createPassChecker({ verifier, roster, store, isOnline })`, `ClueProvider storage`, `JourneyProvider storage`).

## Rendu et cache (Next.js 16)

- **Langue** : lue via `next/root-params` dans `initLocale()` (jamais `await params` dans un layout) → layouts statiques, App Shell préservé.
- **Pages publiques** : 100 % statiques (prérendu fr + en).
- **Pages privées** : chaque page porte sa propre frontière `<Suspense>` (`AdminBoundary`), car les pages sont rendues en parallèle de leur layout.
- **Invitation** : `export const instant = false` : la page dépend entièrement du jeton.
- **Quiz** : `yamlQuizSource.load()` utilise `"use cache"` + `cacheLife("max")` : modifier le YAML puis redéployer.

## Le film : navigation et transitions

1. `SceneLink` = `Link` de next-intl + `transitionTypes` (`scene-forward` / `scene-back`).
2. Chaque page enveloppe son contenu dans `<Scene>` (ou un `ViewTransition` équivalent pour l'accueil) qui associe ces types aux classes CSS `scene-forward` / `scene-back` (glissement + flou, 420 ms).
3. Morph : la carte de l'accueil et l'en-tête de la scène partagent `morphName(scene)` (`share="morph"`, `default="none"`).
4. Les sections ont la classe `.reveal` : apparition pilotée par le scroll en CSS natif (`animation-timeline: view()`), sans JavaScript.
5. `PlayerBar` : la progression du scroll devient un timecode (`runtime` de la scène).
6. `NextScene` : la suite dépend du profil choisi (`roles.ts`), sinon de l'ordre par défaut.

Sans support navigateur des View Transitions, la navigation fonctionne normalement, sans animation. `prefers-reduced-motion` coupe toutes les animations.

## Données (Supabase)

| Table | Contenu | Lecture | Écriture |
| --- | --- | --- | --- |
| `wedding_days` | 3 jours, plan de table oui/non | tous | migration |
| `guests` + `guest_days` | réponses RSVP | admin | `submit_rsvp` (public), update admin |
| `venue_tables`, `seat_assignments` | plan de table | staff / admin | admin (trigger de capacité) |
| `invitations` | jeton + empreinte SHA-256 | admin | `issue_invitation` |
| `scans` | historique des passages | staff | `redeem_invitation` (verrou de ligne) |
| `staff` | rôle `admin` / `security` | soi-même | SQL manuel |

Le QR code encode l'URL `/invitation/<jeton>` ; le jeton (24 octets aléatoires) ne contient aucune donnée. Hors ligne, le téléphone de la sécurité ne stocke que les empreintes.

## Stockage navigateur (localStorage)

| Clé | Contenu |
| --- | --- |
| `everafter:role:v1` | profil choisi à l'accueil |
| `everafter:clues:v1` | losanges trouvés |
| `everafter:checklist:v1` | carnet de voyage |
| `everafter:roster:<jour>`, `everafter:pending-scans` | scan hors ligne |
| `sessionStorage everafter:cold-open` | ouverture déjà vue dans la session |

## Ajouter…

- **Une scène** : clé dans `sceneKeys`, entrée dans `scenes`, page sous `(site)/`, textes `nav.<clé>` + `journey.taglines.<clé>`, l'ajouter aux `path` de `roles.ts` (le test le vérifie).
- **Un profil** : `roleIds` + `roles` (scène de départ unique), textes `journey.roles.<id>`.
- **Une question** : `content/quiz.yaml` (voir l'en-tête du fichier).
- **Un sticker** : un fichier dans `journey/ui/stickers/` + une ligne dans `sticker.tsx`.
- **Une langue** : `i18n/routing.ts`, `messages/<code>.json`, bloc `<code>:` dans chaque question YAML et dans `quiz-schema.ts`.

## Commandes

```bash
npm run dev          # développement
npm run build        # build de production (valide aussi le YAML et le prérendu)
npm run typecheck    # TypeScript
npm run lint         # ESLint
npm test             # Vitest : domaine + YAML
npm run test:db      # migration SQL sur PGlite
```
