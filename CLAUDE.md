# CLAUDE.md — L'Hirondelle (Bordeaux)

Ce fichier définit les règles strictes de **Direction Artistique (DA)** et d'**Architecture Technique** pour le site vitrine du restaurant **L'Hirondelle** (43 Quai Richelieu, Bordeaux).

> **Contexte pour toute session (locale ou cloud) :** `PRODUCT.md` (pour qui, pourquoi), `DESIGN.md` (système visuel), `.impeccable/surfaces/src-app-tsx.md` (contrat de direction), `docs/fleur-audit.md` (relevé du template Fleur : mesures, animations, captures).
> **Noms des plats (français ↔ chinois) :** `docs/carte-concordance.md`.
> **Skill taste-skill :** sur ce site, seulement pour la typo et la couleur ; ne jamais restructurer les sections selon son modèle ni corriger ses FAIL de mise en page (fermer sa porte avec `gate.mjs --done`).

> **Sources de vérité obligatoires :**
> - Textes définitifs (zéro *Lorem Ipsum*) : `docs/copywriting_complet_l_hirondelle.md`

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
- `--color-paper` `#FFFFFF` : fond de page, header (toutes les pages) et footer, à plat (pas de texture, pas de dégradé). Le hero (multiply) s'y fond, le texte sur le bleu est en blanc.
- `--color-cobalt` `#2238A8` : le bleu de la devanture. **Aplats bord à bord** (bandeau du hero, « La maison », Carte Secrète), liens et actions sur fond clair, chinois.
- `--color-mist` `#F8F8F8` : gris neutre de la citation épinglée avec les photos qui défilent (`App.tsx`) et de « Ils en parlent ». « Ce qu'on sert », entre les deux, est en `paper` : la section qui recouvre la citation doit se détacher. La crème de Fleur a été retirée (client, 26/12/2026).
- `--color-ink` / `--color-ink-soft` `#1B1E27` / `#3D4150` : texte, dessins au trait sur fond clair.
- `--color-vermilion` `#B8352A` : piment, mentions « Exemple » ; **jamais un bouton**.

### Grammaire
- Sections en aplats pleins qui se suivent (papier → bleu → gris → papier → gris…), sans cartes, ombres ni coins arrondis.
- Titres et libellés en **capitales**, texte court et factuel (ton carte de bistro, pas de récit). Liens d'action en capitales suivis d'une flèche `→`.
- **Dessins au trait** (`src/components/Doodles.tsx`) : un seul tracé, une seule épaisseur, `currentColor` (blanc sur le bleu, encre sur le papier).
- **Photos** (`src/components/PhotoFrame.tsx`) : `object-cover`, cadrées serré, en quinconce avec une légende courte. Sans `src`, un emplacement marqué « Photo à venir · sujet » (jamais une photo d'un autre lieu présentée comme la nôtre).
- Les photos de `public/photos/` sont **provisoires** (Licence Unsplash, ou Creative Commons avec `credit` affiché ; provenance dans `content.ts`) ; à remplacer par le shooting. Sauf `terrasse-soir.webp` et `porte-soir.webp` (la même, recadrée sur la porte), la devanture, fournie par le client.

### Typographie (celle du template Fleur, sauf le chinois)
- **Titres** (`h1`–`h3`, `font-display`) : `Helvetica Neue` Light (300), en capitales ; `Inter` Light (`public/fonts/InterVariable.woff2`) en repli hors Apple. La règle de base est dans `index.css` : pas de `font-medium` sur un titre.
- **Tout le reste** (`font-sans`) : `Courier Prime` (`public/fonts/CourierPrime-*.ttf`), texte, nav, liens, boutons.
- **Chinois :** `Ma Shan Zheng` (`font-cn`, `font-brush`), réduite aux caractères du site via `__CN_FONT_TEXT__` (`vite.config.ts`), `Noto Serif SC` en repli. Une seule graisse. Toujours avec sa classe, qui l'emporte sur la règle des titres.

### Assets
- Hero : le canvas dessine la vidéo du vol (aquarelle) en `mix-blend-multiply` ; blanc rendu transparent image par image (iOS). Garder ce traitement tant que l'intro reste.
- `piment-icone.png` : détouré, **pas** de multiply. `sceau-secret.png` : masque du sceau de la Carte Secrète, toujours en papier sur le bleu (jamais rouge sur bleu). `ink-blot.png` ne sert plus.

---

## 3. Structure du Projet

```text
src/
├── components/
│   ├── SmoothScroll.tsx        # Instance globale unique Lenis <-> GSAP
│   ├── Nav.tsx                 # Header (transparent sur la devanture, papier ensuite) : burger, La carte (/carte/) | L'HIRONDELLE (centré, souligné) | Click & Collect, Réserver (en ligne) ; texte seul, ni bouton ni flèche (refusés par le client) ; mobile : nom à gauche, burger à droite, barre d'action en bas. `page="carte"` : ancres vers /#section, barre d'action réduite à Réserver
│   ├── NavOverlay.tsx          # Menu burger plein écran (Fleur) : <dialog> sur gris, liens géants centrés (nav.overlayLinks), section courante en cobalt, croix qui pivote au survol
│   ├── Doodles.tsx             # Dessins au trait : Chili, RiceBowl, Wok, Swallow
│   ├── PhotoFrame.tsx          # Photo du shooting, photo d'illustration marquée (`stock`, `credit`) ou emplacement « Photo à venir »
│   ├── ShowDishModal.tsx       # « Montrer en salle » : nom chinois en très grand
│   ├── SpiceGauge.tsx          # Jauge de piment (piment-icone.png × 1..3)
│   └── acts/
│       ├── Act1HeroCanvas.tsx  # Intro auto-play (vol) puis devanture + bandeau bleu (nom, 3 lignes, action, ouvert/fermé)
│       ├── House.tsx           # Aplat bleu « La maison de Jing & Chen » + dessins au trait, lien « À propos → » (/a-propos/)
│       ├── Day.tsx             # PressQuote (mention presse sticky, épinglée de la journée jusqu'à Réserver) + Day (5 photos en quinconce qui passent dessus, légendes à gauche)
│       ├── Offers.tsx          # « Ce qu'on sert » sur papier : 7 piments en quart de cercle (les bouteilles de Fleur), titre à gauche, 3 offres en diagonale
│       ├── Reviews.tsx         # « Ils en parlent » : visuel pleine largeur en tête (salle quand elle existe, sinon montagnes à l'encre), reels du Guide Ultime, de Chi Fan Paris, de Rototo et d’Alicia Dorey (quatre colonnes, deux par deux sous `xl` ; code d'intégration officiel : blockquote + embed.js), avis Google (emplacements : dev seulement)
│       ├── Act4SecretMenu.tsx  # Aplat cobalt : titre collé à gauche, noms chinois à droite, « Lire la carte » révèle les noms français
│       ├── Reserve.tsx         # « Réserver » (section 7 de Fleur) : titre centré, barre de réservation en ligne (#reserver)
│       └── Act5Footer.tsx      # Footer 4 colonnes : nom + hirondelle, navigation, adresse et accès (#acces), horaires
├── lib/scribble.ts             # Transition entre les pages (« Blue scribble ») : trait cobalt DrawSVG, bordé d'un liseré papier (visible sur les fonds cobalt), qui couvre puis s'efface (tracé `WIDE` en paysage, `TALL` en portrait, jamais étiré) ; clé sessionStorage lue aussi en tête des trois index.html ; rien sous mouvement réduit
├── lib/closures.ts             # Ouvert ou fermé : horaires + fermetures décidées dans la gestion (hero via LiveStatus et HeroClosure, footer via ClosureNotice, chargés à part)
├── lib/page.ts                 # Type Page + sectionHref (#section sur l'accueil, /#section ailleurs)
├── data/content.ts             # Tous les textes (source de vérité, cf. docs/copywriting_complet_l_hirondelle.md)
├── data/menu.ts                # Plats, prix et Carte Secrète, réexportés par content.ts ; lus aussi par le serveur : aucun import ici
├── App.tsx                     # Accueil (index.html → main.tsx)
├── CartePage.tsx               # La carte, /carte/ (carte/index.html → carte-main.tsx)
└── AboutPage.tsx               # « À propos », /a-propos/ (a-propos/index.html → a-propos.tsx) : page About de Fleur, grille 450/495/495 sur gris, portrait + texte, puis 3 sous-blocs + photo ; Chili et RiceBowl qui respirent (±25 px)
```

- **Trois pages** (Vite multi-entrées, `build.rollupOptions.input`, aucun routeur) : `/`, `/carte/` et `/a-propos/`, chacune avec son `<head>`. Nav, footer et `SmoothScroll` (une instance de Lenis par page) sont partagés. Lien vers la carte : toujours `nav.menuHref` (`/carte/`, avec la barre finale) ; ancre de l'accueil dans un composant partagé : `sectionHref(page, '#…')`.
- **`/carte/`** (page Menu de Fleur, `docs/fleur-audit.md` §3) : écran partagé 50/50 dès `md`, photos collées à gauche (`section.photo` de `fullMenu` : chacune glisse sur la précédente, CSS seul, sous le header), carte à droite sur `mist` ; mobile : photo pleine largeur au-dessus du titre de sa section. Hiérarchie plus contrastée que Fleur (client, 26/12/2026) : grand titre de section sur un filet, nom et prix en gras sur la même ligne, chinois dessous, description en `ink-soft`. **Aucune animation** (Fleur n'en a pas), sauf l'hirondelle du footer. Contenu : `fullMenu` uniquement (`courses` : étapes d'un menu) ; noms de la carte française de la maison ; sans prix confirmé, « Prix à venir » ; section vide masquée. Boissons et vins groupés (`group`) ; `dineIn` : section servie en salle, absente de la commande à emporter.
- **Réservation en ligne : partout, site publié compris** (`docs/reservation-poc.md`, `docs/reservation-serveur.md`), par le serveur (`api`, Vercel + Neon) ; `VITE_BOOKING=demo` (`npm run demo`) garde tout dans le navigateur, site et gestion réunis. Bandeau « Version de test » tant que la maison n'est pas prête. Côté client : `/reservation/`, `src/components/booking/`, fonctions `api/booking.ts` et `api/order.ts` (`server/site.ts`). **Back-office : application à part dans `gestion/`** (second projet Vercel, Root Directory `gestion`, ses fonctions dans `gestion/api/`, sa CSP dans `gestion/vercel.json`), en **shadcn/ui** (`gestion/src/gestion.css`, hors DA du site, le cobalt pour l'action principale). Cinq écrans dans `Shell.tsx` : `#accueil` (chiffres), `#commandes`, `#reservations`, `#clients` (répertoire déduit des commandes et réservations, complété par import Excel ou CSV, `src/lib/customers.ts`, `src/lib/customerFile.ts`, `gestion/api/customers.ts` ; ticket remis au client `gestion/src/ReceiptDialog.tsx`, fiche repas sans commande en tuiles `gestion/src/MealBuilder.tsx`), `#historique` (paginé), détail dans `docs/gestion.md` ; une commande change d'étape par glisser-déposer (`gestion/src/OrderDrag.tsx`) ou par ses boutons, dans les deux sens. Une action s'affiche avant la réponse du serveur : son effet va dans `src/lib/changes.ts`, et `remote.ts` l'annule si elle est refusée. Chiffres et historique : TanStack Query, `src/lib/history.ts`, `gestion/api/history.ts`. Fonctions Vercel à Francfort (`regions` des deux `vercel.json`), à côté de Neon ; ne jamais remettre une fonction de la maison ou un lien vers la gestion dans le site public. Partagé : règles `src/lib/booking.ts`, horaires `src/data/hours.ts`, données `src/lib/bookingStore.ts` (choisit `bookingDemo.ts` ou `bookingApi.ts`), `server/` (imports en `.ts`, réécrits grâce aux `api/tsconfig.json`). Base : `db/schema.sql`, un rôle Postgres par projet ; celui du site ne peut lire ni nom ni téléphone. Serveur muet : `BookingGate` renvoie vers le téléphone, jamais un formulaire mort.
- **Commande à emporter : partout** (`docs/commande-poc.md`), comme la réservation. `/commander/` (`src/CommandePage.tsx`, `src/components/order/`), parcours de Wix Restaurants dans la DA du site ; écran du restaurant `gestion/src/Orders.tsx` (`#commandes`), alerte sonore `gestion/src/chime.ts`. Règles `src/lib/order.ts` ; données `src/lib/orderStore.ts` (choisit `orderDemo.ts` ou `orderApi.ts`, ce dernier bâti comme `bookingApi.ts` sur `src/lib/remote.ts`) ; fonctions `api/order.ts` et `gestion/api/orders.ts`. Carte `src/data/takeaway.ts` (tirée de `menu.ts`, prix confirmés seulement) ; **le serveur recalcule les prix**, jamais ceux du navigateur. Photos d'illustration `src/data/dishPhotos.ts` (licence libre, auteur affiché ; sinon le nom chinois au pinceau). Cases à bord fin admises ici, comme la référence.
- **E-mails** (`docs/emails.md`, Brevo) : textes `src/data/emails.ts`, rendu et envoi `server/mail.ts`, file d'attente `server/outbox.ts` (écrite dans la transaction de la réservation), reprise, délai « Défaire » et rappels `gestion/server/sweep.ts`, tâche du matin `gestion/api/reminders.ts`. Sans clé, rien ne part et rien ne casse. Jamais de texte saisi par un visiteur dans un e-mail à un client. Coordonnées de la maison partagées avec le serveur : `restaurant` dans `src/data/hours.ts`.
- **Impression des commandes** (`docs/impression.md`, éteinte sans `PRINTER_KEY`) : l'imprimante interroge `gestion/api/printer.ts` (Star CloudPRNT ou Epson Server Direct Print). File `gestion/server/printer.ts`, déduite des commandes ; ticket en image `gestion/server/ticket.ts`. Un ticket n'est imprimé que si l'imprimante le confirme ; verrouiller la commande avant ses tickets.
- **Bon de cuisine sur l'imprimante USB du restaurant** (`docs/impression.md`) : imprimé par le navigateur du PC où elle est branchée, `gestion/src/autoPrint.ts`, réglage par appareil.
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
- Dessins : attribut `data-loop` (`breathe-x`, `breathe-y`, `swing`, `wiggle`), en pause hors écran ; `data-loop-range` règle l'amplitude de `breathe` (10 px par défaut, 25 sur « À propos »). La carte : volet sur le titre, offres en cascade ; piments n° 1 et 3 qui tournent de 36° (cover 0–35 % et 15–50 %), les autres en fondu (cover 22–32 %), mesurés sur leur conteneur (un `<svg>` n'a pas d'`offsetHeight`) ; la rotation de base est sur le conteneur (GSAP absorbe un `rotate` CSS posé sur l'élément animé). Avis : volet sur le titre (même taille que la Carte Secrète), montée lente commune. Journée : chaque photo remonte de 400 px entre cover 65 % et 80 % (desktop et mobile) ; citation : apparition 1 s à l'entrée, mobile seulement. La citation est `sticky` dans un conteneur (`App.tsx`) qui va de la journée à Réserver : chaque section suivante est `relative` et opaque pour la recouvrir.

### D. Acte 4 — La Carte Secrète (`Act4SecretMenu.tsx`)
- **Avant (par défaut) :** aplat `cobalt` bord à bord, texte papier. À gauche (collé, desktop) : sceau 秘 en papier, titre, une phrase, bouton bordé « Lire la carte → ». À droite : les noms chinois au pinceau, sans traduction, et trois dessins au trait à la place qu'elle prendra. Ni encre, ni bleu nuit (refusés par le client, 24/12/2026).
- **Interaction :** au clic (bouton, sceau ou nom chinois), le sceau fait tampon, les dessins s'effacent et les noms français se révèlent de gauche à droite, ligne après ligne (CSS, `clip-path` et `opacity` seulement). La hauteur de la section ne change jamais.
- **« Montrer en salle » :** une fois la carte lue, chaque plat ouvre `ShowDishModal`.
- **Contenu :** uniquement les onze plats qui ne figurent **que** sur la carte chinoise de la patronne (`docs/carte-concordance.md`). Ni prix, ni piment, ni « mot de la cuisine » tant que la maison ne les a pas donnés.

---

## 5. Protocole de Travail pour Claude

1. **Développement incrémental :** Construire le site **acte par acte** (Acte 1 → validation → Acte 2, etc.). Ne pas tout générer d'un seul bloc.
2. **Zéro texte inventé :** tous les textes viennent de `src/data/content.ts` ; les faits (adresse, prix, horaires, plats, Jing & Chen) ne s'inventent pas. Aucun faux avis ni photo d'un autre lieu publiés comme vrais.
3. **Code propre :** Composants fonctionnels TypeScript strictement typés, pas de `any`, pas de styles inline inutiles si faisable en classes Tailwind.