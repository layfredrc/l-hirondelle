# CLAUDE.md — L'Hirondelle (Bordeaux)

Ce fichier définit les règles strictes de **Direction Artistique (DA)** et d'**Architecture Technique** pour le site vitrine du restaurant **L'Hirondelle** (43 Quai Richelieu, Bordeaux).

> **Contexte pour toute session (locale ou cloud) :** `PRODUCT.md` (pour qui, pourquoi), `DESIGN.md` (système visuel), `.impeccable/surfaces/src-app-tsx.md` (contrat de direction), `docs/fleur-audit.md` (relevé du template Fleur : mesures, animations, captures).
> **Skill taste-skill :** sur ce site, seulement pour la typo et la couleur ; ne jamais restructurer les sections selon son modèle ni corriger ses FAIL de mise en page (fermer sa porte avec `gate.mjs --done`).

> **Sources de vérité obligatoires :**
> - Textes définitifs (zéro *Lorem Ipsum*) : `docs/copywriting_complet_l_hirondelle.md`
> - Textes chinois : `src/data/content.zh.ts`, à relire par Jing & Chen dans `docs/traduction-zh.md` (généré)

---

## 1. Stack Technique

- **Framework :** Vite + React 18/19 + TypeScript (strict mode)
- **Styling :** Tailwind CSS
- **Scroll & Animations :** `lenis` + `gsap` (`ScrollTrigger`)
- **Rendu Hero :** HTML5 `<canvas>` 2D haute densité (vidéo H.264 dessinée image par image)

---

## 2. Direction Artistique (Règles Non-Négociables)

**Direction « Bistro bleu » (refonte du 21/12/2026).** Référence structurelle : le template Wix Studio « Fleur » (fr.wix.com/website-template/view/html/3302), repris fidèlement pour la structure et la grammaire, jamais pour ses images, dessins ou textes. Le jaune de la référence devient le **bleu de la devanture**. Contrat de direction : `.impeccable/surfaces/src-app-tsx.md` ; système détaillé : `DESIGN.md` ; produit (public, objectif) : `PRODUCT.md`.

### Palette (`src/index.css`)
- `--color-paper` `#FFF6E3` : fond de page, la crème de la citation de Fleur (complémentaire du bleu), à plat (pas de texture, pas de dégradé). Le hero (multiply) s'y teinte, le texte sur le bleu est en crème.
- `--color-cobalt` `#2238A8` : le bleu de la devanture. **Aplats bord à bord** (bandeau du hero, section « La maison »), liens et actions sur fond clair, chinois.
- `--color-mist` `#F8F8F8` : gris neutre de « Ce qu'on sert » et « Ils en parlent », le seul fond sans couleur (comme Fleur).
- `--color-ink` / `--color-ink-soft` `#1B1E27` / `#3D4150` : texte, dessins au trait sur fond clair.
- `--color-night` `#111C5C` : Carte Secrète ouverte (et le header sur cette section).
- `--color-vermilion` `#B8352A` : piment, sceau 秘, mentions « Exemple » ; **jamais un bouton**.

### Grammaire
- Sections en aplats pleins qui se suivent (papier → bleu → papier → gris…), sans cartes, ombres ni coins arrondis.
- Titres et libellés en **capitales**, texte court et factuel (ton carte de bistro, pas de récit). Liens d'action en capitales suivis d'une flèche `→`.
- **Dessins au trait** (`src/components/Doodles.tsx`) : un seul tracé, une seule épaisseur, `currentColor` (blanc sur le bleu, encre sur le papier).
- **Photos** (`src/components/PhotoFrame.tsx`) : `object-cover`, cadrées serré, en quinconce avec une légende courte. Sans `src`, un emplacement marqué « Photo à venir · sujet » (jamais une photo d'un autre lieu présentée comme la nôtre).
- Les photos de `public/photos/` sont **provisoires** (Licence Unsplash, provenance dans `content.ts`) ; à remplacer par le shooting. Sauf `terrasse-soir.webp` et `porte-soir.webp` (la même, recadrée sur la porte), la devanture, fournie par le client.

### Typographie (celle du template Fleur, sauf le chinois)
- **Titres** (`h1`–`h3`, `font-display`) : `Helvetica Neue` Light (300), en capitales ; `Inter` Light (`public/fonts/InterVariable.woff2`) en repli hors Apple. La règle de base est dans `index.css` : pas de `font-medium` sur un titre.
- **Tout le reste** (`font-sans`) : `Courier Prime` (`public/fonts/CourierPrime-*.ttf`), texte, nav, liens, boutons.
- **Pages chinoises (`/zh/`) :** mêmes rôles, mêmes tailles. Le latin et les chiffres gardent Helvetica / Courier ; le chinois passe en `PingFang SC` Light (Apple) ou `Noto Sans SC` Light pour les titres, et en `Zhuque Fangsong` (la machine à écrire chinoise, réduite aux caractères du site au build) pour le reste. Le pinceau reste réservé à l'enseigne, aux noms de plats et au lien « 中文 ». Interligne du texte 1,75.
- **Chinois :** `Ma Shan Zheng` (`font-cn`, `font-brush`), réduite aux caractères du site via `__CN_FONT_TEXT__` (`vite.config.ts`), `Noto Serif SC` en repli. Une seule graisse. Toujours avec sa classe, qui l'emporte sur la règle des titres.

### Assets
- Hero : le canvas dessine la vidéo du vol (aquarelle) en `mix-blend-multiply` ; blanc rendu transparent image par image (iOS). Garder ce traitement tant que l'intro reste.
- `sceau-secret.png`, `piment-icone.png` : détourés, **pas** de multiply. `ink-blot.png` : masque de l'encre de la Carte Secrète.

---

## 3. Structure du Projet

```text
src/
├── components/
│   ├── SmoothScroll.tsx        # Instance globale unique Lenis <-> GSAP
│   ├── Nav.tsx                 # Header (transparent sur la devanture, papier ensuite) : burger | L'HIRONDELLE (centré, souligné) | La carte → (/carte/), Réserver → (tel:, sinon Venir → itinéraire) ; mobile : nom à gauche, burger à droite, barre d'action en bas. `page="carte"` : gris de la page, ancres vers /#section, barre d'action réduite à Réserver
│   ├── LanguageSwitch.tsx      # La même page dans l'autre langue : « 中文 » au pinceau / « Français » (« FR » sur mobile), à côté du burger et au bas du menu burger ; garde la section en cours
│   ├── NavOverlay.tsx          # Menu burger plein écran (Fleur) : <dialog> sur gris, liens géants centrés (nav.overlayLinks), section courante en cobalt, croix qui pivote au survol
│   ├── Doodles.tsx             # Dessins au trait : Chili, RiceBowl, Wok, Swallow
│   ├── PhotoFrame.tsx          # Photo du shooting ou emplacement « Photo à venir »
│   ├── ShowDishModal.tsx       # « Montrer en salle » : nom chinois en très grand
│   ├── SpiceGauge.tsx          # Jauge de piment (piment-icone.png × 1..3)
│   └── acts/
│       ├── Act1HeroCanvas.tsx  # Intro auto-play (vol) puis devanture + bandeau bleu (nom, 3 lignes, action, ouvert/fermé)
│       ├── House.tsx           # Aplat bleu « La maison de Jing & Chen » + dessins au trait, lien « À propos → » (/a-propos/)
│       ├── Day.tsx             # PressQuote (mention presse sticky, épinglée de la journée jusqu'à Réserver) + Day (5 photos en quinconce qui passent dessus, légendes à gauche)
│       ├── Offers.tsx          # « Ce qu'on sert » sur gris : 7 piments en quart de cercle (les bouteilles de Fleur), titre à gauche, 3 offres en diagonale
│       ├── Reviews.tsx         # « Ils en parlent » : visuel pleine largeur en tête (salle quand elle existe, sinon montagnes à l'encre), avis Google (exemples marqués : dev seulement)
│       ├── Act4SecretMenu.tsx  # Sceau + titre + bouton, l'encre nuit monte, carte des initiés
│       ├── Reserve.tsx         # « Réserver » (section 7 de Fleur) : titre centré, rangée téléphone / aujourd'hui / adresse + « Appeler pour réserver » (#reserver)
│       └── Act5Footer.tsx      # Footer 4 colonnes : nom + hirondelle, navigation, adresse et accès (#acces), horaires
├── lib/locale.ts               # Langue de la page, lue sur <html lang>
├── lib/page.ts                 # Type Page + pageHref (/carte/ ou /zh/carte/) + sectionHref (#section sur l'accueil, /#section ailleurs)
├── data/content.ts             # Point d'entrée des composants : le contenu dans la langue de la page
├── data/content.fr.ts          # Tous les textes français et tous les faits (source de vérité, cf. docs/copywriting_complet_l_hirondelle.md)
├── data/content.zh.ts          # Les mots en chinois ; prix, horaires, piment, liens et photos viennent de content.fr.ts
├── App.tsx                     # Accueil (index.html → main.tsx)
├── CartePage.tsx               # La carte, /carte/ (carte/index.html → carte-main.tsx)
└── AboutPage.tsx               # « À propos », /a-propos/ (a-propos/index.html → a-propos.tsx) : page About de Fleur, grille 450/495/495 sur gris, portrait + texte, puis 3 sous-blocs + photo ; Chili et RiceBowl qui respirent (±25 px)
```

- **Deux langues :** chaque page existe en chinois sous `/zh/` (`zh/index.html`, `zh/carte/`, `zh/a-propos/` : même script, `lang="zh-Hans"`, `<head>` traduit). Tout texte ajouté à `content.fr.ts` se traduit dans `content.zh.ts` (un bloc manquant ne compile pas), puis `node --experimental-strip-types scripts/export-traduction.ts` met à jour le document de relecture et liste les oublis. Aucun texte en dur dans un composant : mentions d'interface dans `ui`. Pas de redirection automatique selon la langue du navigateur.
- **Trois pages** (Vite multi-entrées, `build.rollupOptions.input`, aucun routeur) : `/`, `/carte/` et `/a-propos/`, chacune avec son `<head>`. Nav, footer et `SmoothScroll` (une instance de Lenis par page) sont partagés. Lien vers la carte : toujours `nav.menuHref` (`/carte/`, avec la barre finale) ; ancre de l'accueil dans un composant partagé : `sectionHref(page, '#…')`.
- **`/carte/`** (page Menu de Fleur, `docs/fleur-audit.md` §3) : écran partagé 50/50 dès `md`, photos collées à gauche (`section.photo` de `fullMenu` : chacune glisse sur la précédente, CSS seul, sous le header), carte à droite sur `mist` ; mobile : photo pleine largeur au-dessus du titre de sa section, prix sous la description. **Aucune animation** (Fleur n'en a pas), sauf l'hirondelle du footer. Contenu : `fullMenu` uniquement ; sans prix, « Prix à venir » ; section vide masquée.
- Ordre de l'accueil : Hero → La maison → Mention épinglée + La journée → Ce qu'on sert → Ils en parlent (visuel pleine largeur en tête) → Carte Secrète → Réserver → Footer.
- Assets : `public/intro/vol.mp4` + `hero.webp` (intro, générés par `scripts/prepare-intro.mjs`), `public/photos/*.webp` (photos), `public/assets/` (sceau, piment, tache d'encre). Les aquarelles d'origine restent dans `sources/img/` (hors déploiement).

---

## 4. Spécifications Techniques & Contraintes

### A. Moteur de Scroll (Lenis + GSAP)
- Instancier **une seule** instance de `Lenis` au niveau racine (`SmoothScroll.tsx` ou `App.tsx`).
- Synchroniser impérativement :
  - `lenis.on('scroll', ScrollTrigger.update)`
  - `gsap.ticker.add((time) => lenis.raf(time * 1000))`
  - `gsap.ticker.lagSmoothing(0)`
- **Cleanup React StrictMode :** Toujours encapsuler les animations GSAP dans `gsap.context(() => { ... }, containerRef)` et appeler `ctx.revert()` dans le `return` du `useEffect`.

### B. Acte 1 — Hero Canvas (`Act1HeroCanvas.tsx`)
- **DPR Retina :** Plafonner `window.devicePixelRatio` à `2` pour éviter de saturer le GPU sur mobile.
- **Ratio :** Dessiner la vidéo en `object-contain` logique (ne jamais déformer le `16:9`) ; le cadrage glisse vers la devanture pendant le vol et la centre dans la zone au-dessus du bandeau bleu (×1.5 sur mobile).
- **Chargement :** la `<video>` (muette, `playsinline`, invisible dans le DOM pour iOS) démarre au montage ; sa première image est dessinée dès `loadeddata`. Une seule vidéo pour desktop et mobile.
- **Pas de scroll-scrubbing ni de pin :** le hero est une section fixe de `100svh` ; le scroll vers « La maison » est immédiat.
- **Intro auto-play (~3 s, vidéo ×1,6) :** le cadrage, l'apparition du hero et l'atterrissage se calent sur son `currentTime` (si elle bufferise, tout l'attend). Le premier geste (molette, toucher, touche) atterrit aussitôt ; `lockScroll` n'empêche que le défilement sous le vol. À la fin, le vol **revient en boucle** (comme la vidéo de fond de la référence) : 15 s posé sur la devanture, fondu par le papier, nouveau vol à ×1 ; redessiné seulement quand l'image change, arrêté hors écran ; bouton pause/lecture en bas à gauche de la devanture (au survol, au clavier, toujours visible au doigt), la pause du visiteur est respectée. `hero.webp` sert d'image d'attente et de repli (lecture auto refusée). Le header est visible dès la première image ; à ~70 % du vol : fondu du titre, du repère et des CTA. Bouton « Passer l'intro ». Délai de secours de 3 s : lecture pas démarrée (réseau lent, lecture auto bloquée par l'économie d'énergie iOS) → on atterrit directement.
- **Une fois par session** (`src/lib/intro.ts`, `sessionStorage`), position de scroll non restaurée au rechargement ; sautée sur un lien profond (`#ancre`) : le visiteur arrive directement sur la section visée. Sans intro, la devanture s'affiche et le premier vol part 15 s plus tard.
- **Accessibilité (`prefers-reduced-motion`) :** ni intro ni boucle (la vidéo n'est pas chargée), dernière frame et hero complet affichés d'emblée.

### C. Mouvement des sections (`src/lib/motion.ts`)
- Effets repris de Fleur (`docs/fleur-audit.md` §7) via `useMotion(ref, setup)` : `gsap.matchMedia` limité à la section, rien n'est créé sous `prefers-reduced-motion`, `revert()` au démontage.
- Dessins : attribut `data-loop` (`breathe-x`, `breathe-y`, `swing`, `wiggle`), en pause hors écran ; `data-loop-range` règle l'amplitude de `breathe` (10 px par défaut, 25 sur « À propos »). La carte : volet sur le titre, offres en cascade ; piments n° 1 et 3 qui tournent de 36° (cover 0–35 % et 15–50 %), les autres en fondu (cover 22–32 %), mesurés sur leur conteneur (un `<svg>` n'a pas d'`offsetHeight`) ; la rotation de base est sur le conteneur (GSAP absorbe un `rotate` CSS posé sur l'élément animé). Avis : montée lente commune. Journée : chaque photo remonte de 400 px entre cover 65 % et 80 % (desktop et mobile) ; citation : apparition 1 s à l'entrée, mobile seulement. La citation est `sticky` dans un conteneur (`App.tsx`) qui va de la journée à Réserver : chaque section suivante est `relative` et opaque pour la recouvrir.

### D. Acte 4 — La Carte Secrète (`Act4SecretMenu.tsx`)
- **État verrouillé (par défaut) :** sur le papier, centré : petit sceau `sceau-secret.png`, titre en capitales, une phrase, bouton bordé « Ouvrir la carte → ».
- **Interaction :** Au clic sur « Ouvrir la carte », le sceau fait tampon (léger `scale`), puis l'encre bleu nuit `#111C5C` monte depuis le point d'appui et la carte des initiés s'affiche (texte papier).
- **Pas d'image qui suit le curseur** sur le fond bleu nuit : mise en page purement typographique.
- **« Montrer en salle » :** chaque plat est cliquable et ouvre `ShowDishModal`. Encart « Le réflexe du Hunan » avant la liste.
- **Contenu déverrouillé :** guide à montrer en salle (« Demandez la carte chinoise… »), plats d'initiés uniquement, avec prix. Afficher les plats avec le nom chinois en grand (`font-cn`), le nom français en capitales, la jauge de piment (répétition de `piment-icone.png` de 1 à 3 fois) et le « Mot de la cuisine ».
- Appeler `ScrollTrigger.refresh()` après l'ouverture de la Carte Secrète si la hauteur du DOM change, afin de ne pas décaler les triggers de l'Acte 5.

---

## 5. Protocole de Travail pour Claude

1. **Développement incrémental :** Construire le site **acte par acte** (Acte 1 → validation → Acte 2, etc.). Ne pas tout générer d'un seul bloc.
2. **Zéro texte inventé :** tous les textes viennent de `src/data/content.fr.ts` et `content.zh.ts` ; les faits (adresse, prix, horaires, plats, Jing & Chen) ne s'inventent pas. Aucun faux avis ni photo d'un autre lieu publiés comme vrais.
3. **Code propre :** Composants fonctionnels TypeScript strictement typés, pas de `any`, pas de styles inline inutiles si faisable en classes Tailwind.