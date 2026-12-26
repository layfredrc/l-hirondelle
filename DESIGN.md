---
name: L'Hirondelle · « Bistro bleu »
description: Bistro du quai en bleu devanture. Structure du template Wix « Fleur » (aplats bord à bord, capitales, photos en quinconce, dessins au trait), typo de Fleur (Helvetica Neue Light + Courier Prime), chinois au pinceau.
colors:
  paper: '#FFFFFF'
  mist: '#F8F8F8'
  cobalt: '#2238A8'
  ink: '#1B1E27'
  ink-soft: '#3D4150'
  vermilion: '#B8352A'
typography:
  display:
    fontFamily: "'Helvetica Neue', 'Inter', Arial, sans-serif"
    fontSize: clamp(2rem, 3.4vw, 3rem)
    fontWeight: 300
    lineHeight: 1.02
  quote:
    fontFamily: "'Helvetica Neue', 'Inter', Arial, sans-serif"
    fontSize: 3rem
    fontWeight: 300
    lineHeight: 1.25
  title:
    fontFamily: "'Helvetica Neue', 'Inter', Arial, sans-serif"
    fontSize: 1.25rem
    fontWeight: 300
    lineHeight: 1.4
  body:
    fontFamily: "'Courier Prime', 'Courier New', monospace"
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "'Courier Prime', 'Courier New', monospace"
    fontSize: 1rem
    fontWeight: 400
    letterSpacing: 0.06em
  wordmark:
    fontFamily: "'Helvetica Neue', 'Inter', Arial, sans-serif"
    fontSize: 1.25rem
    fontWeight: 300
    letterSpacing: 0.32em
  chinese:
    fontFamily: "'Ma Shan Zheng', 'Noto Serif SC', serif"
    fontWeight: 400
rounded:
  none: 0px
spacing:
  page-x: 24px
  page-x-md: 40px
  container: 1440px
  section-y: 56px
  section-y-lg: 112px
  touch: 44px
components:
  button-outline:
    textColor: '{colors.paper}'
    typography: '{typography.label}'
    rounded: '{rounded.none}'
    padding: 0 20px
    height: 48px
  link-action:
    textColor: '{colors.cobalt}'
    typography: '{typography.label}'
    height: 44px
  button-outline-ink:
    textColor: '{colors.ink}'
    typography: '{typography.label}'
    rounded: '{rounded.none}'
    padding: 0 24px
    height: 48px
  nav-bar-hero:
    backgroundColor: transparent
    textColor: '{colors.ink}'
  nav-bar:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink}'
  band-hero:
    backgroundColor: '{colors.cobalt}'
    textColor: '{colors.paper}'
  photo-label:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink}'
---

# DESIGN.md · L'Hirondelle, direction « Bistro bleu »

Système visuel du site, relevé sur le code livré le 21/12/2026 (branche `redesign-bistro-bleu`, puis `home-fleur-motion` : mouvement de Fleur, citation épinglée, bloc Réserver, footer en quatre colonnes). La grammaire de mouvement vit dans `src/lib/motion.ts`, l'audit des effets de Fleur (E1–E17) dans `docs/fleur-audit.md`. Les tokens vivent dans `src/index.css`, les textes dans `src/data/content.ts`, le contrat de direction dans `.impeccable/surfaces/src-app-tsx.md`, le produit dans `PRODUCT.md`.

---

## 0. Vérification du DESIGN.md généré depuis le template

Le fichier produit par l'outil (`@designmdcc/cli`) **ne décrit pas Fleur** : il a lu la page de présentation de Wix (`fr.wix.com/website-template/view/html/3302`), dont le template n'occupe qu'une iframe. Mesure faite sur la démo réelle (`wix.com/demone2/ws-fleur`, styles calculés, 1440 px) :

| Valeur générée | Ce que Fleur utilise réellement | Ce qu'on en fait |
|---|---|---|
| Accent `#3910ED` (violet) | Introuvable. L'accent est un **jaune `#F6C138`**, avec une crème `#FFF6E3`, un gris `#F8F8F8` et un brun `#524013`. | Le jaune devient **le bleu de la devanture**. La crème est retirée (client, 26/12/2026), le gris devient `mist`. |
| Police `Madefor` partout | Madefor est la police de l'interface Wix. Fleur met ses titres en **Helvetica Light (~62 px)** et son texte courant en **Courier New**. | **Repris tel quel** : Helvetica Neue Light + Courier Prime, le chinois restant au pinceau (§3). |
| Focus `#116DFF` | C'est le bleu du bandeau Wix, pas celui du template. | Le focus utilise le cobalt (outline natif). |
| Ombres multi-couches violettes, cartes à ombre | Aucune ombre dans le template. | **Aucune ombre.** |
| Rayons 4 / 6 / 7 / 81 px | Quasi aucun (trois éléments d'interface Wix). | **Angles droits partout.** |
| Grille 1200 px, 12 colonnes, breakpoints « suggérés » | Non mesuré par l'outil (il le dit lui-même). | Conteneur 1440 px, grilles par section (§4). |

**À retenir de Fleur, et seulement ça :** des sections en aplats pleins qui se suivent bord à bord, un bandeau de couleur sous l'image du hero, des titres et libellés en capitales, des photos en quinconce avec des légendes courtes, des dessins au trait qui débordent des sections, des offres disposées en diagonale et des liens « ACTION → ». Aucun asset, dessin ni texte de Fleur n'est repris.

---

## 1. Thèse

Un bistro du quai, en bleu devanture. Le site se lit comme une carte de bistro : court, en capitales, factuel. Ce qui donne envie, ce sont les plats, la terrasse et la Carte Secrète, pas un récit. Seule l'intro (le vol de l'hirondelle) garde l'aquarelle, comme un seuil.

- **Mode :** persuader (le visiteur décide de venir ce soir).
- **Action principale :** « Réserver → » (`tel:`, réservation par téléphone uniquement). Sans numéro, elle redevient « Venir ce soir → » (itinéraire). Action secondaire : « La carte → ».
- **Moment signature :** la Carte Secrète. La carte chinoise telle quelle, noms au pinceau sur l'aplat bleu ; un clic révèle la traduction, puis « Montrer en salle » affiche le nom chinois en très grand pour le serveur.

---

## 2. Couleur

| Token | Hex | Rôle |
|---|---|---|
| `paper` | `#FFFFFF` | Fond de page, header et footer, à plat. Le canvas du hero s'y fond en `multiply`, le texte sur le bleu est en blanc. |
| `mist` | `#F8F8F8` | Gris neutre de la citation épinglée, des photos de la journée et de « Ils en parlent ». |
| `cobalt` | `#2238A8` | Le bleu de la devanture (mesuré sur la façade). Aplats bord à bord (bandeau du hero, La maison), liens et actions sur fond clair. |
| `ink` / `ink-soft` | `#1B1E27` / `#3D4150` | Texte et dessins au trait sur fond clair. |
| `vermilion` | `#B8352A` | Piment, mentions « Exemple ». **Jamais un bouton**, jamais un fond. |

Sur le bleu, le texte et les dessins sont en `paper`. La sélection de texte est en cobalt sur papier.

**Contrastes (WCAG) :** ink/paper 16,6 · cobalt/paper et paper/cobalt 9,5 · ink-soft/mist 8,7 · cobalt/mist 8,2 · vermilion/paper 5,9 · vermilion/mist 5,0. Tous les couples passent le niveau AA, texte courant compris.

**Rythme des fonds :** papier (hero) → bandeau bleu → bleu (La maison) → gris (citation épinglée et La journée) → papier (Ce qu'on sert) → gris (Ils en parlent) → bleu (Carte Secrète) → papier (Réserver) → papier (footer, séparé par un filet `ink` à 15 %). Deux sections voisines ne partagent un fond que si un titre les sépare nettement.

---

## 3. Typographie (actée le 21/12/2026 : celle de Fleur, sauf le chinois)

| Rôle | Police | Pile CSS | Licence |
|---|---|---|---|
| Titres (`h1`–`h3`, `font-display`) : nom du hero, sections, citations, nom dans le header et le footer | **Helvetica Neue Light** (300), en capitales | `'Helvetica Neue', 'Inter', Arial, sans-serif` | Helvetica Neue est installée sur les appareils Apple. Ailleurs, c'est **Inter Light** (OFL, `InterVariable.woff2`), téléchargée seulement si Helvetica Neue manque. « Helvetica » seule est exclue de la pile, car Windows la remplace par Arial, qui n'a pas de Light. |
| Tout le reste (`font-sans`) : texte courant, navigation, liens d'action, boutons, légendes | **Courier Prime** (400, 700 pour les boutons des modales) | `'Courier Prime', 'Courier New', monospace` | OFL, `CourierPrime-Regular/Bold.ttf`. Pas de fichier italique : le navigateur penche le romain. |
| Chinois (`font-cn`, `font-brush`) | **Ma Shan Zheng**, inchangée | `'Ma Shan Zheng', 'Noto Serif SC', serif` | Réduite aux caractères du site (`__CN_FONT_TEXT__`, `vite.config.ts`). |

Comme Fleur l'utilise, Courier Prime n'est pas ici un déguisement : c'est la voix de la carte, tapée à la machine. Les titres font le contrepoint, fins et larges.

**Règles :**
- La règle de base `h1, h2, h3 { font-family: display; font-weight: 300 }` vit dans `index.css`. Ne pas remettre de `font-medium` sur les titres.
- Le chinois porte toujours sa classe (`font-cn` / `font-brush`), qui l'emporte sur la règle des titres. Une seule graisse, jamais de gras simulé, toujours en grand quand il porte le sens.
- Capitales pour les titres, libellés, navigation et actions. Interlettrage : 0,06 em pour les actions, 0,08 em pour la navigation, 0,32 em pour le nom.
- Le texte courant reste en casse normale ; dans le bandeau du hero, les trois lignes passent en capitales. Interlignage ~1,6, `text-wrap: pretty`.
- Tailles : `text-sm` (légendes) · `text-base` / `text-lg` (texte) · `text-xl`–`text-3xl` (titres de section ; 2,6 rem pour le titre centré de Réserver) · `text-5xl`–`text-7xl` (nom du hero, citation épinglée, chinois en salle). « À propos » reprend les tailles de Fleur : h1 37 px (28 sur mobile), sous-titre et h2 20 px (17), intitulés 18 px, texte 16 px, interligne 1,4.
- Chiffres (prix, horaires, notes) en `tabular-nums`.
- Préchargement : seulement `CourierPrime-Regular.ttf` (texte du premier écran).

---

## 4. Mise en page

- **Conteneur :** `max-w-[1440px] mx-auto`, marges `px-6` (mobile) et `md:px-10`. Les aplats de couleur, eux, vont toujours **bord à bord**.
- **Sections :** pleine largeur, sans cartes, sans ombre, sans coins arrondis, sans trait vertical décoratif. Respiration verticale de `py-14` à `md:py-28` selon le poids de la section.
- **Grilles propres à chaque section** (pas de grille 12 colonnes globale) :
  - La maison : une rangée de trois (titre / texte / action) sous les dessins.
  - La journée : d'abord la citation épinglée (`sticky top-0 h-svh`, centrée), puis la liste qui commence juste sous elle (la photo 1 entre par le bas quand la citation s'épingle) et passe par-dessus. La citation reste épinglée jusqu'à Réserver, recouverte par chaque section (positionnée, opaque). Liste en quinconce aux positions et formats relevés sur Fleur (desktop et mobile), légendes à gauche sous la photo ; chaque photo remonte de 400 px entre cover 65 % et 80 %.
  - Ce qu'on sert : 4 colonnes égales (titre, puis offres en diagonale, intitulés en Courier) ; au-dessus et le long du bord droit, le même piment 7 fois en quart de cercle, pointe en avant, qui pivote à chaque pas (les bouteilles de Fleur). Mobile : titre à gauche, offres dans la colonne de droite, la courbe redescend à gauche.
  - Ils en parlent : visuel pleine largeur en tête (1440/594, mobile 390/231) : la salle quand elle existe, sinon les montagnes du Hunan à l'encre (`public/photos/montagnes-hunan.webp`, de `sources/img/montagne.jpeg`).
  - Ils en parlent : `0.7fr + 3 × 1fr`, titre à gauche, trois avis Google en colonnes (la mention presse est passée dans la citation épinglée).
  - Réserver (`#reserver`) : colonne centrée de 1120 px (dessin, titre, une phrase), puis une rangée `1fr 1fr 1fr auto` alignée en bas : téléphone, statut du jour, adresse, bouton.
  - Page « À propos » (`/a-propos/`, page About de Fleur) : deux sections sur `mist`, grille `450fr 495fr 495fr` (marges 22,5 px, photos 450 × 626 et 450 × 634, texte sur 405 px). 1 : titre et sous-titre / portrait / deux paragraphes, « Réserver → » (`/#reserver`), piment au trait. 2 : titre et bol de riz / trois sous-blocs (intitulés en Courier) / photo. Mobile : une colonne, photos 340/400, la photo de la section 2 passe avant les sous-blocs.
  - Footer : `1.2fr 1fr 1fr 1fr` (nom et hirondelle, navigation de la page, adresse et accès `#acces`, horaires et téléphone), filet haut `ink` à 15 %. Pas de plan, pas d'image, pas de réseaux ni de newsletter.
- **Page La carte (`/carte/`, `CartePage.tsx`), la page Menu de Fleur :** écran partagé 50/50 bord à bord dès 768 px (pas de conteneur 1440), sur `mist`, header compris. À gauche, les photos des sections (`section.photo`) en `sticky top-16`, hautes d'un écran moins le header : chacune glisse sur la précédente (Fleur n'en a qu'une), la dernière sort avec la fin de la carte. Étiquette « Photo d'illustration » en haut, jamais rognée. À droite, marges 20 px (haut) et 40 px (côtés). **Hiérarchie plus contrastée que Fleur** (client, 26/12/2026 : titres de section et plats se confondaient) : `h1` 63 px à 1440, `h2` 40 px sur un filet encre de 1 px, sections tous les 96 px, plats tous les 36 px ; nom et prix en Courier **gras** sur la même ligne, chinois seul sur la ligne du dessous, description en `ink-soft`, étapes des menus en petites capitales cobalt. Sous 768 px : chaque photo en pleine largeur (4/3) au-dessus du titre de sa section (écart voulu : Fleur n'en a pas), marges 20 px, `h1` 44 px, accroche 14 px, `h2` 24 à 32 px, sections tous les 80 px, plats tous les 36 px, prix sur la ligne du nom. Mesures de la référence : `docs/fleur-audit.md` §3.
- **Hero :** `h-svh` en colonne. Le canvas de la devanture occupe l'espace libre, puis vient le bandeau bleu (nom en capitales, trois lignes factuelles, actions, statut ouvert/fermé). 湘辣诱惑 est vertical à droite sur desktop, et passe dans le titre sur mobile.
- **Pas d'eyebrow** (surtitre en petites capitales au-dessus d'un titre) : le titre suffit.

---

## 5. Composants

| Élément | Règle |
|---|---|
| Header (`Nav.tsx`) | Grille `1fr auto 1fr` : burger à gauche (trois traits à la main, 32 px, aligné sur la marge de page, cobalt au survol), puis « La carte » ; **L'HIRONDELLE** centré et souligné ; « Click & Collect » (seulement si la commande en ligne existe) et « Réserver » (`tel:` ou en ligne) à droite. Liens en **texte seul**, avec un soulignement qui se trace au survol (500 ms) : ni bouton ni flèche (boutons, puis flèches de Fleur qui se retournent, essayés et refusés par le client, 25/12/2026). **Transparent au-dessus de la devanture seulement**, papier dès le bandeau bleu (fondu de couleur 700 ms). Sur mobile : nom à gauche, burger (24 px) à droite, et barre d'action au pouce en bas (« La carte » / « Réserver » sur cobalt), masquée sur le hero et de Réserver jusqu'en bas. Sur `/carte/` et `/a-propos/` : papier, opaque (transparent chez Fleur, mais les plats passeraient sous le texte), et la barre d'action, visible dès le haut, est masquée sur le footer (réduite à « Réserver » sur `/carte/`). |
| Menu plein écran (`NavOverlay.tsx`) | `<dialog>` natif, aplat `mist` opaque, sans animation d'entrée ni de sortie. Liens centrés en Helvetica Light capitales, interligne 1,4 : 4,3 % de la largeur sur desktop (62 px à 1440, 96 px au plus), 16 px sur mobile dans des lignes de 44 px. Section en cours de lecture et survol en cobalt, sans transition (`aria-current="location"`, ou `"page"` sur `/carte/` et `/a-propos/`). Croix de 24 px à la place du burger. Ferment : la croix, Échap, un lien (pas le fond). Focus sur le premier lien à l'ouverture, rendu au burger à la fermeture. Liens dans `nav.overlayLinks`. |
| Lien d'action | Capitales, cobalt (papier sur le bleu), flèche `→` (`↗` pour un lien externe, avec « (nouvel onglet) » en `sr-only`). Hauteur d'au moins 44 px. |
| Bouton bordé | Bordure 1 px de la couleur du texte, angles droits. Réservé aux actions fortes : « Réserver → » (papier, dans le bandeau), « Ouvrir la carte → », « Appeler pour réserver → » (encre). Hauteur 48 px. Au survol, il s'inverse (fond de la couleur du texte). |
| `PhotoFrame` | `object-cover`, cadrage serré, légende courte avec un horaire (« 13 h · Le wok, à feu vif »). Une photo `stock` porte le libellé **« Photo d'illustration »**, suivi de l'auteur et de la licence en lien (`credit`) quand la licence l'exige. Sans `src`, un emplacement hachuré « Photo à venir · sujet ». |
| Dessins au trait (`Doodles.tsx`) | Chili (épaule, collerette, pointe en crochet, un reflet), RiceBowl, Wok, Swallow (mascotte : posée de profil comme sur l'enseigne, queue en V ; pas de silhouette en vol, qui se lit comme un poisson). Un seul tracé, épaisseur 2, `currentColor`, tremblement de main (filtre SVG feTurbulence + feDisplacementMap). Ils **débordent** du bord des sections (`-right-12`, rotation légère). Masqués ou réduits sur mobile. Ceux qui bougent le déclarent : `data-loop` (boucle) ou `data-scroll` (lié au défilement), cf. §6. |
| Citation épinglée (`Day.tsx`) | La mention réelle (`reviews.mentions[0]`), verbatim, en capitales Helvetica Light, `text-3xl`→`text-5xl`, 20 ch max, entre « », centrée dans un écran collant. Dessous : « Auteur, contexte » en encre douce, puis le lien vers la source (cobalt, `↗`). Les photos de la journée passent par-dessus ; leurs légendes ont un fond papier pour rester lisibles. Sans mention, pas de bloc. |
| Bloc Réserver (`Reserve.tsx`) | RiceBowl au trait, titre centré en capitales (« Poussez la porte du 43 Quai Richelieu »), une phrase en encre douce. Rangée de faits : libellé en petites capitales espacées (0,08 em, encre douce) au-dessus de la valeur en `text-lg` ; téléphone et adresse sont des liens cobalt (`→` / `↗`), le statut du jour est du texte. Puis le bouton bordé encre. **Pas de faux champs de formulaire** : la réservation se fait par téléphone. |
| Footer (`Act5Footer.tsx`) | Quatre colonnes (§4). En-têtes de colonne en petites capitales encre. Liens de navigation en capitales encre, cobalt au survol et pour la page courante (`aria-current`) ; l'adresse mène à Google Maps. L'hirondelle respire (`breathe-y`). Une ligne de fin en `text-sm` encre douce. |
| Rangée de plat (`CartePage.tsx`) | Nom en Courier 16 px capitales, puis le chinois au pinceau (20 px, cobalt) ; description à 12 px, encre ; jauge de piment à 12 px ; prix à droite, sur la ligne du nom (sous la description sur mobile). 16 px de marge haut et bas, **ni filet, ni fond, ni survol**. Sans prix connu : « Prix à venir » en encre douce, `text-sm`. Un menu liste ses étapes (`courses` : libellé en encre douce, choix à la ligne). Pas de prix à variantes tant que la vraie carte n'en a pas. |
| Jauge de piment | `piment-icone.png` répété de 1 à 3 fois. |
| Modale (`ShowDishModal`) | `<dialog>`, focus piégé, Échap pour fermer. Titres en Helvetica Light et en capitales, comme le reste du site. |

---

## 6. Mouvement

- **Intro :** vidéo du vol (~3 s, lue ×1,6) dessinée dans un canvas, avec le blanc rendu transparent image par image. Une fois par session, sautée sur un lien `#ancre`, interrompue au premier geste. Elle peut suivre la transition entre les pages (première arrivée sur l'accueil depuis une autre page) : choix assumé, le trait puis le vol. Bouton « Passer l'intro ».
- **Boucle du hero (comme la vidéo de fond de Fleur) :** après l'intro, ou d'emblée sans elle, la devanture reste 15 s, puis fondu par le papier (0,6 s sortie, 0,8 s entrée) et nouveau vol à ×1. « Lire » pendant l'attente relance le vol aussitôt. Redessiné seulement quand l'image change, arrêté hors écran. Bouton pause/lecture (icône cobalt, 44 px) en bas à gauche de la devanture : au survol, au clavier, toujours visible au doigt. La pause du visiteur est respectée.
- **Transition entre les pages (`src/lib/scribble.ts`, d'après le « Blue scribble » d'extrafazant.nl) :** au clic sur un lien vers une autre des trois pages, un trait cobalt (un seul tracé, une seule épaisseur, comme les dessins au trait, mais à l'échelle de l'écran) se dessine en 1 s en s'épaississant jusqu'à couvrir l'écran ; la page suivante se charge dessous, puis le trait s'efface dans son sens de tracé en 1,25 s (`power1.inOut`, GSAP DrawSVG). Un liseré papier borde le trait : invisible sur les pages blanches, il le garde lisible quand la section quittée ou visée est elle-même cobalt (« La maison », Carte Secrète), comme un dessin au trait blanc sur le bleu. Deux tracés : en paysage, une grande boucle puis une boucle intérieure, étirées à l'écran ; en portrait (`max-aspect-ratio: 4/5`), des boucles d'écriture qui descendent l'écran, **jamais étirées** (`slice`), pour que le trait garde une seule épaisseur sur téléphone. C'est le seul moment où tout l'écran devient un aplat cobalt. Le calque est un `popover` (au-dessus du menu plein écran ouvert) ; l'arrivée est couverte dès la première image par un script en tête des trois `index.html`. Liens externes, `tel:`, ancres de la page courante et clics avec modificateur restent natifs. Pas de variante « chinoise » : le Hunan est porté par les plats, la Carte Secrète et le pinceau, la transition reste dans le néo-bistro bleu.
- **Carte Secrète :** le sceau 秘 fait tampon (0,5 s), volet de gauche à droite (E7) sur les noms français, 45 ms d'écart par ligne, pendant que les dessins s'effacent. CSS, `clip-path` et `opacity` seulement : la hauteur ne change pas.
- **Survols et révélations :** `duration-300` pour les survols, `duration-500` pour les apparitions. Pas de pin GSAP ni d'image qui suit le curseur ; l'épinglage de la citation est du CSS (`sticky`).
- **Menu plein écran :** seule la croix bouge, 0 → 90° en 200 ms `ease`, **au survol**. Placée sous le curseur qui vient de cliquer le burger, elle pivote donc dès l'ouverture à la souris ; rien au clavier, au doigt ni en mouvement réduit.
- **Grammaire de Fleur (`src/lib/motion.ts`), mesurée sur le template (`docs/fleur-audit.md` §7) :**
  - `useMotion(ref, setup)` : un `gsap.matchMedia` limité à la section. Sous `prefers-reduced-motion`, rien n'est créé et le contenu reste dans son état final. Tout est annulé au démontage.
  - Deux courbes : `float` = `sine.inOut` (`cubic-bezier(0.445,0.05,0.55,0.95)`) et `reveal` = `power2.inOut` (`cubic-bezier(0.645,0.045,0.355,1)`).
  - `floatIn` : opacité et 60 px vers le haut, une seule fois à l'entrée (haut à 85 %). Court pour les offres (0,3 s, cascade 0,1 s) ; long pour les avis (1,2 s, 0,4 s de délai, colonnes ensemble) ; bol et wok de « La carte » en 1,2 s, cascade 0,2 s.
  - `revealIn` : volet `clip-path` de gauche à droite, 1,2 s, sur le titre de « La carte ».
  - `loopDrawings` : les dessins `data-loop` bouclent, en pause hors écran. `breathe-x` / `breathe-y` ±10 px sur 5 s (`data-loop-range="25"` sur « À propos » : ±25 px, la mesure de la page About de Fleur, seul mouvement de cette page) ; `swing` ±12° autour d'un pivot en haut sur 8 s ; `wiggle` 10 s (10 / −8 / 6 / −4°, −10 px).
  - Liés au défilement (`scrub`, repère `cover()`) : le piment de « La carte » tourne de +36° (cover 0 → 35 %) ; chaque photo de la journée remonte de 400 px (200 sur mobile) entre cover 65 et 80 %.
- **Page La carte :** aucune animation (hors la transition entre les pages), ni entrée ni survol des plats (vérifié sur Fleur, en 1440 et 390) ; la photo collée est du CSS. Seule l'hirondelle du footer respire.
- **`prefers-reduced-motion` :** ni intro ni boucle (dernière image du vol affichée d'emblée, vidéo non chargée), l'encre apparaît sans animation, navigation native entre les pages (pas de trait).
- Une seule instance de Lenis, synchronisée avec le ticker GSAP. Chaque animation passe par `gsap.context()` et `ctx.revert()`.

---

## 7. Contenu et vérité (règles de design autant que de texte)

- **Zéro fait inventé :** adresse, prix (menu dès 20,90 €), horaires, plats, histoire de Jing & Chen. Tout vient de `content.ts`.
- **Photos :** jamais la photo d'un autre lieu présentée comme la nôtre. Les photos Unsplash de `public/photos/` sont provisoires, leur provenance est notée dans `content.ts` et elles sont marquées « Photo d'illustration » jusqu'au shooting.
- **Avis :** jamais de faux avis publié. Les avis d'exemple ne s'affichent qu'en dev (`import.meta.env.DEV`). Les mentions (influenceurs, presse) sont citées mot pour mot, avec un lien, et uniquement si elles datent d'après la reprise par Jing & Chen (juillet 2016).
- **Ton :** phrases courtes, concrètes et datées (« 12 h · Le service du midi commence »). Pas de registre publicitaire (« sans compromis », « une explosion de saveurs »).

---

## 8. À ne pas faire

- Ombres, cartes, coins arrondis, dégradés, textures de papier.
- Vermillon sur un bouton ou en fond.
- Eyebrow au-dessus d'un titre, trait vertical décoratif d'un seul côté.
- Une troisième police latine, ou une graisse de titre au-dessus de 300.
- Violet, jaune ou toute autre couleur de la référence Wix : ici, l'accent est le bleu de la devanture.
- Texte en cobalt sur le bleu : sur un aplat, le texte est toujours en papier.
- Réutiliser un asset, un dessin ou un texte de Fleur.

---

## 9. Feuille de route

### Fait (refonte du 21/12/2026)
- [x] Structure Fleur reconstruite : hero et bandeau bleu, La maison, La journée, Ce qu'on sert, Ils en parlent, Carte Secrète, footer.
- [x] Palette « Bistro bleu », textures et aquarelles de section retirées.
- [x] Typo de Fleur : Helvetica Neue Light + Courier Prime, chinois au pinceau (Satoshi et Soria retirées).
- [x] Dessins au trait faits main (filtre de tremblement) qui débordent des sections.
- [x] Textes réécrits (court, factuel, horaires dans les légendes).
- [x] Carte Secrète sur l'aplat bleu : noms chinois d'abord, traduction au clic (24/12/2026 ; encre et bleu nuit retirés, sceau en papier au-dessus du titre).
- [ ] **Carte Secrète :** noms français, piment et prix des onze plats à valider avec la patronne.
- [x] « Ils en parlent » : mention vérifiée du Guide Ultime (reel Instagram), avis Google d'exemple affichés en dev seulement.
- [x] Mouvement de Fleur (`motion.ts`) : dessins qui respirent, se balancent et frétillent, volet sur le titre, apparitions, piment qui tourne, photos qui accélèrent en sortie. Rien en mouvement réduit.
- [x] Header transparent sur la devanture ; « Réserver → » en action principale (`tel:`).
- [x] Mention presse déplacée dans une citation épinglée que les photos de la journée recouvrent ; « Ils en parlent » ne garde que les avis Google.
- [x] Bloc Réserver (`#reserver`) et footer en quatre colonnes.
- [x] Menu burger plein écran de Fleur (`NavOverlay.tsx`) ; « La maison » et « Horaires & accès » y sont passés depuis le header.
- [x] Page La carte (`/carte/`) en écran partagé, à la place de la modale.
- [x] Relecture design finale et fichier `.impeccable/design.json`.
- [x] Page « À propos » (`/a-propos/`), réplique de la page About de Fleur ; « À propos » depuis La maison, le menu burger et le footer.

### À faire
- [ ] **Portrait de Jing & Chen** et photo de cuisine ou d'ingrédients pour « À propos » (la porte ouverte, `porte-soir.webp`, et une photo d'illustration en attendant).
- [ ] **Menu burger :** valider les deux libellés pour lecteurs d'écran (`nav.openLabel`, `nav.closeLabel`).
- [ ] **Shooting photo :** remplacer les photos d'illustration (« 21 h · La terrasse » a la sienne, fournie par le client), et ajouter la photo de salle (`roomPhoto` : elle remplace d'elle-même les montagnes en tête de « Ils en parlent »).
- [x] **La carte :** composition des deux menus et 21 plats avec leur prix (`docs/carte-concordance.md`).
- [ ] **La carte, suite :** plats restants (réponses de la patronne attendues), desserts et thés, vraies photos de plats de `/carte/` (`section.photo` ; en attendant, quatre photos d’illustration).
- [ ] **Avis Google réels :** note, nombre d'avis, trois extraits avec lien. Retirer ensuite `placeholderNote`.
- [ ] **Embed des reels** (Instagram, TikTok, Shorts) à côté des citations, chargés au clic (façade statique, puis le lecteur au clic) pour ne pas embarquer les scripts tiers au chargement de la page.
- [x] **Téléphone et horaires :** confirmés par la carte française de la patronne (23/12/2026).

### Éléments de la version précédente à réintégrer (candidats, à valider un par un)

Les aquarelles d'origine sont dans `sources/img/` et l'ancien contenu sur la branche `main`. Chaque élément ne revient que s'il respecte la grammaire ci-dessus : aplat, capitales, rôle précis.

| Élément d'avant | Source | Où il pourrait revenir |
|---|---|---|
| Aquarelles des plats signature (poulet croustillant, bol de porc, bol de poisson, marmite) | `bol_*.jpeg`, `poulet_croustillant.jpeg`, `marmite.jpeg` | Sur la page « La carte », en vignettes à côté des plats, pour garder le fil aquarelle de l'intro. Ou comme repli « illustration » à la place des photos Unsplash en attendant le shooting (option la plus honnête). |
| « Les signatures de la maison » (ancien Acte 3) | `main:src/data/content.ts` | Une section plats (nom chinois en grand, nom français en capitales, prix) entre La journée et Ce qu'on sert, si la carte seule ne suffit pas à donner envie. |
| Plan de Bordeaux aquarelle | `map.jpeg` | Plus de colonne « Venir » : le footer a été livré sans plan ni image. Seule place possible, la colonne « Nous trouver » (adresse et accès), à valider. |
| Hirondelle à Bordeaux, théière, piment, épices | `hirondelle_bordeau.jpeg`, `the.jpeg`, `piment.jpeg`, `epice.jpeg` | Plutôt redessinés au trait (`Doodles.tsx`) que repris en aquarelle, pour rester dans la grammaire. |
| Montagnes et nuages (le « Lointain ») | `montagne.jpeg`, `nuages.jpeg` | À éviter en fond. Possible en bandeau unique et fixe derrière la Carte Secrète verrouillée, si on veut un rappel du Hunan. |
| Récit du Hunan (ancien Acte 2) | `main:src/data/content.ts` | Pas comme récit. Au plus une ligne factuelle dans La maison. |
