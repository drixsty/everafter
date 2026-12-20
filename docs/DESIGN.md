# Design — Everafter

## Direction artistique (mobile-first)

Identité éditoriale **chaleureuse, tactile et vivante**, pensée d'abord pour l'usage mobile (zones pouce, safe-area, swipe tactile, cibles ≥ 44 px) puis déployée avec ampleur sur ordinateur.

- **Palette** : lin ivoire (`#F6F2EA`), indigo ndop royal (`#112242`), laiton ambré (`#B3863C`), champagne (`#EFE3CA`), émeraude botanique (`#1B5642`), terre cuite (`#9C4434`).
- **Typographie** : `Cormorant Garamond` (titres et prénoms), `Inter` (interface et lecture), `JetBrains Mono` (repères et compteurs), `Antonio` (réservée à la signature Lonside Studio).
- **Matière** : ombres multicouches (`.soft-shadow`, `.card-shadow`, `.folio-shadow`), verre dépoli léger sur les contrôles flottants, transitions fluides (`--ease-soft`).

## Parcours et écrans

1. **Accueil (`/`)** — dossier en lin indigo scellé, seul au centre sur la table lumineuse (`.linen-surface`). Au clic/toucher, révélation de la première page sans scroll : prénoms, compte à rebours, **5 cartes photo interactives** (carrousel snap + indicateurs de pagination sur mobile ; éventail sur ordinateur), actions `Refermer` et `Lancer le parcours →`.
2. **Menu (`SceneMenu`)** — barre pilule flottante en haut sur les pages intérieures (absente sur `/`). Sur mobile, tiroir en grille `2×3` avec miniatures photo.
3. **Histoire (`/histoire`)** — sans colonne gauche : **ligne horizontale droite pointillée** à segment actif animé, récit centré, triptyque photo N&B/couleur/N&B avec **swipe tactile** (mobile) et flèches `←`/`→` (clavier).
4. **Programme, Album, Infos, Jeux, RSVP** — split-screen sticky sur ordinateur (grande photo à gauche avec titre et infos utiles superposés) ; bannière compacte en haut sur mobile pour afficher tout de suite le contenu utile.
5. **Album (`/album` & `/admin/album`)** — galerie publique **vide par défaut** avec dépôt invité (**aperçu photo instantané** avant envoi), modération de visibilité et suppression côté admin.
6. **Infos (`/infos`)** — onglets pilules défilables horizontalement sur mobile (*Pratique & FAQ*, *Voyage & visa* avec barre de progression, *Traditions*).
