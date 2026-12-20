# Everafter — briefing agent

Lis ce fichier en entier avant de toucher au code. Il donne le contexte, les règles et les pièges.

## Le projet

- **Quoi** : site du mariage d'un client de Lonside Studio (prénoms à venir, placeholders « Prénom » dans `src/config/wedding.ts`).
- **Où / quand** : Douala (Cameroun), avril 2027, 3 jours : **1 · la dot** (rite bamiléké, les deux familles sont de Dschang), **2 · la mairie**, **3 · l'église puis la soirée** (seul jour avec plan de table).
- **Invités** : Douala, reste du Cameroun, diaspora (France, Europe). Site bilingue **fr** (défaut) / **en**.
- **Concept** : le site est **un film**. L'accueil (vidéo save the date en fond) propose 5 cartes de profil ; chaque carte ouvre le film à une scène différente, et la « scène suivante » suit le parcours du profil. Six scènes : 01 Le week-end, 02 Voyage, 03 Traditions, 04 Jeux, 05 Infos, 06 RSVP. Menu partagé sur toutes les scènes.
- **Jeux** : 8 losanges cachés (mot secret `ENSEMBLE` / `TOGETHER`), quiz piloté par `content/quiz.yaml`, memory ndop.
- **Back-office** : RSVP validés par l'admin, plan de table, invitations nominatives avec QR code (modèle fourni par le client), espace sécurité qui scanne les QR (aussi hors ligne).
- **Marque** : le site a sa propre identité colorée ; **Lonside Studio n'apparaît qu'en signature** (ouverture, timecodes, la Ligne, barre de lecture, générique). Voir `docs/DESIGN.md`.

## Documents à lire selon la tâche

| Tâche | Document |
| --- | --- |
| Code, données, routes, cache | `docs/ARCHITECTURE.md` |
| Couleurs, typo, stickers, animations, signature | `docs/DESIGN.md` |
| Textes, ton, vocabulaire, traductions, jeux | `docs/CHARTE-EDITORIALE.md` |
| Installation, Supabase, déploiement | `README.md` |

## Règles non négociables

1. **Architecture par feature** (`src/features/<f>/{domain,ports,application,infrastructure,actions,ui}`). Le domaine est pur et testé. Petits fichiers, une responsabilité chacun.
2. **Aucun texte en dur** dans les composants : tout passe par `src/messages/{fr,en}.json` (mêmes clés dans les deux) ou `content/quiz.yaml`. Les données du mariage sont dans `src/config/wedding.ts`.
3. **Ne rien inventer** sur le mariage (lieux, horaires, noms, prix) : laisser « À confirmer » et le signaler.
4. **Sécurité** : écritures publiques uniquement via les fonctions SQL `security definer` ; RLS sur toutes les tables ; Server Actions qui valident (zod) et appellent `requireAccess()`. Jamais de clé `service_role` dans le code.
5. **Accessibilité** : clavier, focus visible, `prefers-reduced-motion`, contrastes ink sur couleurs. Toute animation doit dégrader proprement.
6. **Avant de rendre** : `npm run typecheck && npm run lint && npm test && npm run test:db && npm run build` doivent passer.

## Pièges Next.js 16 de ce projet

- `proxy.ts` (pas `middleware.ts`) : next-intl puis rafraîchissement Supabase.
- `cacheComponents: true` : toute donnée dynamique (cookies, Supabase) doit être sous un `<Suspense>`. Les pages admin utilisent `AdminBoundary` **dans chaque page**, car pages et layouts se rendent en parallèle.
- Langue : appeler `await initLocale()` (`src/i18n/init-page.ts`, basé sur `next/root-params`) en tête de chaque page/layout. Ne pas faire `await params` pour la langue dans un layout (cela casse le prérendu).
- `export const instant = false` sur les routes entièrement propres à la requête (`/invitation/[token]`).
- Transitions : `SceneLink` pose `transitionTypes` ; `<Scene>` mappe `scene-forward`/`scene-back` ; le morph carte → en-tête utilise `morphName(scene)` des deux côtés, avec `share="morph"` et `default="none"`.
- Le quiz est lu au build (`"use cache"`) : après modification du YAML, relancer le serveur ou rebuild. Un YAML invalide fait échouer le build avec un message précis.

## Où modifier quoi

| Je veux changer… | Fichier |
| --- | --- |
| Prénoms, initiales, dates, échéance RSVP, vidéo | `src/config/wedding.ts` |
| Textes du site | `src/messages/fr.json`, `src/messages/en.json` |
| Questions du quiz | `content/quiz.yaml` |
| Scènes (ordre, couleur, sticker, durée) | `src/features/journey/domain/scenes.ts` |
| Profils de l'accueil et parcours | `src/features/journey/domain/roles.ts` |
| Indices et lettres | `src/features/clues/domain/clue-catalog.ts` |
| Modèle d'invitation (zones du texte et du QR) | `src/config/invitation-template.ts` + `public/invitation/` |
| Vidéo save the date | `public/media/save-the-date.mp4` + `.jpg` (démo générée à remplacer) |
| Couleurs, polices, animations | `src/app/globals.css` |
| Schéma de données | nouvelle migration dans `supabase/migrations/` puis `npm run db:types` |

## Reste à faire (attend le client)

- Prénoms, dates exactes, lieux et horaires des 3 jours, tenues.
- Vidéo save the date réelle, photos, modèle d'invitation (fond + zones).
- Hôtels et tarifs, coordonnées de cadeaux, contacts WhatsApp, réponses FAQ, lexique yemba, déroulé de la dot.
- Message révélé par le mot secret ; éventuels fragments d'histoire des losanges.
- Créer le projet Supabase, pousser la migration, créer les comptes `staff` (admin, sécurité).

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
