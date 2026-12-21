# Everafter — briefing agent

Lis ce fichier en entier avant de toucher au code. Il donne le contexte, les règles et les pièges.

## Le projet

- **Quoi** : site du mariage de **Peter et Cindy** (`couple.initials = "P·C"` dans `src/config/wedding.ts`), client de Lonside Studio.
- **Où / quand** : Douala (Cameroun), avril 2027, 3 jours : **1 · la dot** (rite bamiléké, les deux familles sont de Dschang), **2 · la mairie**, **3 · l'église puis la soirée** (seul jour avec plan de table).
- **Invités** : Douala, reste du Cameroun, diaspora (France, Europe). Site bilingue **fr** (défaut) / **en**.
- **Concept** : le site s'ouvre comme un **dossier scellé** sur la vidéo save the date en boucle (`public/media/save-the-date.mp4`, retournée à `-rotate-90`). À l'ouverture, les prénoms `Peter & Cindy`, la timeline du compte à rebours vers la date du mariage et **4 cartes suspendues** (`Notre histoire`, `Programme`, `Album photo`, `Infos`) mènent vers **5 chapitres** : `01 Histoire`, `02 Programme`, `03 Album`, `04 Infos`, `05 Jeux`. (*Voyage* et *Traditions* sont regroupés dans *Infos*.)
- **RSVP** : **plus de page `/rsvp`**. Le RSVP est une **sidebar flottante partagée** (`RsvpDrawerProvider`, `max-w-3xl`, `rounded-[28px]`) ouverte depuis n'importe quel `<SceneLink href="/rsvp">` (rendu en `<button type="button">`). Il enregistre la demande avec confirmation visuelle récapitulative (`RsvpSuccess`) et permet d'y joindre automatiquement les réponses aux jeux.
- **Jeux** : 8 losanges cachés (mot secret `ENSEMBLE` / `TOGETHER`, pilotés par `content/clues.yaml`), quiz piloté par `content/quiz.yaml`, et **« Qui des deux ? »** (piloté par `content/who-is-who.yaml`, remplace l'ancien memory ndop). Les scores du quiz et les pronostics « Qui des deux ? » sont persistés en `localStorage` et attachables au RSVP (`guests.game_answers`).
- **Album participatif** : 4 dossiers thématiques (`Le couple`, `Traditions`, `Détails`, `Invités`), vide par défaut jusqu'à modération admin, avec sidebar flottante multi-photos (`max-w-xl`, jusqu'à 10 fichiers simultanés).
- **Back-office** : RSVP validés par l'admin (avec affichage des réponses aux jeux), modération de l'album, plan de table, invitations nominatives avec QR code (modèle fourni par le client), espace sécurité qui scanne les QR (aussi hors ligne).
- **Marque** : le site a sa propre identité **Blobs** (blanc galerie, encre obsidienne, bleu cobalt, terracotta, sauge, typo **Inter**) ; **Lonside Studio n'apparaît qu'en signature** dans le générique (`Credits`). Voir `docs/DESIGN.md`.

## Documents à lire selon la tâche

| Tâche | Document |
| --- | --- |
| Code, données, routes, cache, transitions | `docs/ARCHITECTURE.md` |
| Couleurs, typo, formes, animations, signature | `docs/DESIGN.md` |
| Textes, ton, vocabulaire, traductions, jeux | `docs/CHARTE-EDITORIALE.md` |
| Installation, Supabase, déploiement | `README.md` |

## Règles non négociables

1. **Architecture par feature** (`src/features/<f>/{domain,ports,application,infrastructure,actions,ui}`). Le domaine est pur et testé. Petits fichiers, une responsabilité chacun.
2. **Aucun texte en dur** dans les composants : tout passe par `src/messages/{fr,en}.json` (mêmes clés dans les deux) ou `content/*.yaml` (`wedding.yaml`, `quiz.yaml`, `who-is-who.yaml`, `clues.yaml`). `src/config/wedding.ts` sert uniquement de valeurs de repli pour les tests unitaires.
3. **Ne rien inventer** sur le mariage (lieux, horaires, prix, hôtels) : laisser « À confirmer » et le signaler.
4. **Sécurité** : écritures publiques uniquement via les fonctions SQL `security definer` ; RLS sur toutes les tables ; Server Actions qui valident (zod) et appellent `requireAccess()`. Jamais de clé `service_role` dans le code.
5. **Accessibilité** : clavier, focus visible (`:focus-visible`), `prefers-reduced-motion`, contrastes AA/AAA, `aria-haspopup="dialog"` / `role="dialog"`. Toute animation doit dégrader proprement.
6. **Avant de rendre** : `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:db` et `npm run build` doivent passer.

## Directives produit / UI actées (ne pas revenir en arrière)

- **Pas de page `/rsvp`** : uniquement la sidebar flottante partagée (`src/features/rsvp/ui/rsvp-drawer.tsx`).
- **RSVP hors des timelines** : absent de la timeline du menu supérieur et du fil des 4 cartes d'accueil ; présenté en bouton d'action principal **cobalt** (`Confirmer ma présence`) sur l'accueil ouvert, à l'**intérieur** du menu déployé (jamais flottant en dehors du menu en haut), sur les cartes programme et en fin de parcours.
- **Menu supérieur (`SceneMenu`)** : pilule discrète centrée au repos sur desktop, déployée uniquement au **survol** via état React `expanded` (`onMouseEnter`/`onMouseLeave` + `:focus-visible`). Pas de sélecteur `FR / EN` dans le menu (il vit dans le footer `Credits`) ni de pastille de timecode `11:00 / 15:00`.
- **Dossier d'accueil fermé** : seul au centre sur la vidéo continue en boucle, légèrement translucide au repos. Pas de nom ni de timecode autour.
- **Pas de colonne latérale gauche / split-screen** dans les pages intérieures : en-tête centré `SceneHero` puis contenu pleine largeur directement sur `#F9FAFB` (pas de grand cadre blanc englobant).
- **Pas de timeline** dans `/infos`, `/jeux` ni `/album` (uniquement sur `/histoire` et `/programme` en version verticale pointillée à gauche).
- **Pas de `PlayerBar`** flottante, **pas de barres horizontales cobalt** dans `/jeux`, **pas de `TravelChecklist`** dans `/infos`, **pas de bouton `.ics` « Ajouter au calendrier »** dans `/programme`.
- **Typographie** : **Inter** partout (plus de `Cormorant Garamond`). `Antonio` réservée à la signature Lonside Studio.
- **Formulaires** : `CheckField` sans cadre externe, `TextAreaField` à taille fixe (`h-28 resize-none`). Libellés des jours sans préfixe « Jour 1 / 2 / 3 ».

## Pièges Next.js 16 et projet

- `proxy.ts` (pas `middleware.ts`) : next-intl puis rafraîchissement Supabase.
- `cacheComponents: true` : toute donnée dynamique (cookies, Supabase) doit être sous un `<Suspense>`. Les pages admin utilisent `AdminBoundary` **dans chaque page**, car pages et layouts se rendent en parallèle.
- Langue : appeler `await initLocale()` (`src/i18n/init-page.ts`, basé sur `next/root-params`) en tête de chaque page/layout. Ne pas faire `await params` pour la langue dans un layout (cela casse le prérendu).
- `export const instant = false` sur les routes entièrement propres à la requête (`/invitation/[token]`).
- **Transitions** : `SceneLink` pose `transitionTypes` (`scene-forward` / `scene-back`) ; `HomePage` mappe vers `home-exit` / `home-enter` (fond vidéo en `absolute inset-0`) ; `<Scene>` mappe vers `scene-forward` / `scene-back` sans délai ; le `<header>` porte `viewTransitionName: "scene-header"` (`animation: none`) pour rester figé. Plus de `morph` carte → en-tête.
- Après suppression d'une route (`app/.../page.tsx`), lancer `npx next typegen` avant `tsc --noEmit` pour purger `.next/types/validator.ts`.
- `src/shared/lib/cn.ts` utilise `clsx` seul (sans `tailwind-merge`) : ne pas passer de classes Tailwind concurrentes via `className`.
- `next/image` en `fill` dans un conteneur flex exige une hauteur garantie (`aspect-[...]` + `shrink-0`) pour éviter l'avertissement `height of 0`.
- Le quiz est lu au build (`"use cache"`) : après modification du YAML, relancer le serveur ou rebuild. Un YAML invalide fait échouer le build avec un message précis.
- `npm run test:db` exécute désormais les 3 migrations sur PGlite sous Windows (`fileURLToPath`).
- `public/media/save-the-date.mp4` pèse ~89,72 Mo (avertissement GitHub > 50 Mo ; à compresser vers 5–15 Mo et pivoter nativement avant la mise en ligne). `save-the-date.jpg` a été supprimé (pas de `poster` sur `<video>`).

## Où modifier quoi

| Je veux changer… | Fichier |
| --- | --- |
| Prénoms, initiales, ville, dates, lieux, tenues, échéance RSVP, vidéo, lien studio | `content/wedding.yaml` |
| Textes du site | `src/messages/fr.json`, `src/messages/en.json` |
| Questions du quiz | `content/quiz.yaml` |
| Questions « Qui des deux ? » | `content/who-is-who.yaml` |
| Chapitres (ordre, couleur, sticker, durée) | `src/features/journey/domain/scenes.ts` |
| Cartes de l'accueil et parcours | `src/features/journey/domain/roles.ts` |
| Sidebar RSVP partagée & confirmation | `src/features/rsvp/ui/{rsvp-drawer,rsvp-form,rsvp-success}.tsx` |
| Indices et lettres | `content/clues.yaml` |
| Modèle d'invitation (zones du texte et du QR) | `src/config/invitation-template.ts` + `public/invitation/` |
| Vidéo save the date | `public/media/save-the-date.mp4` |
| Couleurs, polices, animations, transitions | `src/app/globals.css` |
| Schéma de données | nouvelle migration dans `supabase/migrations/` puis `npm run db:types` |

## Reste à faire (attend le client)

- Dates exactes, lieux et horaires des 3 jours, tenues.
- Vidéo save the date finale compressée et orientée en paysage, photos du couple, modèle d'invitation (fond + zones).
- Hôtels et tarifs, coordonnées de cadeaux, contacts WhatsApp, réponses FAQ, lexique yemba, déroulé de la dot.
- Message révélé par le mot secret ; éventuels fragments d'histoire des losanges.
- Créer le projet Supabase, pousser les migrations (`20261220000000_init.sql`, `20261220010000_album.sql`, `20261221000000_rsvp_game_answers.sql`), créer les comptes `staff` (admin, sécurité).

## Commandes

```bash
npm install
cp .env.example .env.local     # renseigner Supabase
npm run dev                    # http://localhost:3000 (fr) et /en
npm run typecheck && npm run lint && npm test && npm run test:db && npm run build
```

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
