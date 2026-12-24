# Audit du template Wix Studio « Fleur » : animations, effets et sections

*Relevé du 21/12/2026. Source unique : la démo réelle <https://www.wix.com/demone2/ws-fleur>.*

Ce document sert à planifier les prochains développements de L'Hirondelle. On n'y reprend de Fleur que la structure et le comportement. Aucune image, aucun dessin et aucun texte de Fleur ne doit entrer dans `src/`. Les captures de `docs/fleur-audit/` sont des documents de travail et ne doivent pas être déployées.

---

## 0. Méthode et limites

- **Outil** : Chromium headless piloté par Playwright, en 1440 × 900 (desktop) et en iPhone 13 (mobile). Le site est rendu côté client ; tout a été mesuré dans le navigateur.
- **Mesures** :
  - `document.getAnimations()` relevé tous les 120 px pendant un défilement à la molette, avec le type de timeline (`DocumentTimeline` ou `ViewTimeline`), les keyframes, la durée, le délai, la courbe et les plages `rangeStart`/`rangeEnd` ;
  - un `MutationObserver` sur `class`, `style` et `data-motion-enter` ;
  - les événements `animationstart` et `transitionstart` dès le chargement ;
  - les styles calculés avant et après survol de chaque lien et bouton visible ;
  - les règles CSS `@keyframes` et `:hover`.
- **Moteur d'animation de Wix Studio** : les keyframes CSS s'appellent `motion-floatIn`, `motion-revealIn`, `motion-breathe-1`, `motion-swing-1` et `motion-wiggle-1`. Les effets liés au défilement sont des animations Web Animations API sur une `ViewTimeline` native. Le déclenchement « à l'entrée » pose `data-motion-enter="done"` une seule fois par élément.
- **Réseau** : seuls les traqueurs de Wix (`frog.wix.com`, `panorama.wixapps.net`, Sentry) ont été bloqués par le proxy, sans effet sur le rendu.
- **Ce qui n'a pas pu être observé** :
  - **L'étape « coordonnées » de la réservation.** Sur la démo, « Reserve Now » ouvre une modale « Online reservations are currently unavailable » (capture 11). Les champs du formulaire de coordonnées, leur validation et la confirmation ne sont donc pas documentés ici.
  - **« FIND A TABLE » sur l'accueil.** Après le clic, l'URL reste sur l'accueil. Le résultat n'est pas concluant.
  - Les durées relevées sont celles de Chromium. Aucune variante Safari ou Firefox n'a été vérifiée.

### Pages relevées

Ce sont toutes les pages liées depuis le header, le menu burger et le footer.

| Page | URL | Hauteur desktop |
|---|---|---|
| Accueil | `/ws-fleur` | 9 502 px |
| About | `/ws-fleur/about` | 2 442 px |
| Menu | `/ws-fleur/menu` | 3 130 px |
| Reservations | `/ws-fleur/reservations` | 1 470 px |
| Privacy Policy (lien du footer) | `/ws-fleur/privacy-policy` | 1 556 px |

Les autres liens sortent du site : Facebook, Instagram, `mailto:` et Wix Studio.

### Grammaire commune à toutes les pages

- **Header** : il est fixe, dans un calque épinglé (`position: fixed`, `z-index: 54`). Son fond est **transparent** et ne change jamais au défilement. Il ne masque rien, ne change pas de couleur et ne se réduit pas. Les contenus passent dessous, et le chevauchement est visible sur About (capture 12).
  - Desktop : burger à gauche, logo souligné au centre, « MENU → » et « RESERVATIONS → » à droite.
  - Mobile : logo à gauche, burger à droite, sans les liens.
- **Footer** (570 px, fond crème), en quatre colonnes :
  - le logo avec un dessin qui « respire » ;
  - la navigation, puis le contact et les horaires ;
  - « Follow us » avec des liens fléchés ;
  - la newsletter (e-mail, case à cocher, SUBMIT), puis la politique de confidentialité et le copyright.
- **Typographie** (celle que nous avons reprise) :
  - Helvetica en capitales pour les titres : 33 px pour h1, 20 px pour les titres de section, environ 40 px pour la citation, environ 65 px pour les liens du burger ;
  - Courier en 16 px pour le texte, les liens et les prix.
- **Couleurs mesurées**, pour situer les rôles uniquement :
  - aplat jaune `rgb(246,193,56)` : hero, « secret sauce », page de réservation ;
  - crème `rgb(255,246,227)` : citation, réservation, footer ;
  - gris très clair `rgb(248,248,248)` : services, témoignages, About, Menu ;
  - brun `rgb(82,64,19)` : accent pour la page courante et le survol.
- **Aucune** ombre, aucun coin arrondi (`border-radius: 0` mesuré sur les créneaux de réservation) et aucune carte. C'est compatible avec notre `CLAUDE.md`.

---

## 1. Accueil

### 1.1 Structure, section par section

| # | Section (id Wix) | Fond | Hauteur | Disposition | Rôle |
|---|---|---|---|---|---|
| 1 | Hero `comp-lj6x9hr1` | vidéo, puis bandeau jaune | 900 (780 + 120) | vidéo plein cadre (`object-fit: cover`) ; bandeau en bas : nom sur deux lignes à gauche, paragraphe en capitales à droite | accueil, identité |
| 2 | « Secret sauce » `comp-ljgxfk3f` | jaune | 690 | 6 dessins au trait éparpillés en haut ; en bas, trois colonnes : titre, texte, « ABOUT US → » | présentation de la maison |
| 3 | Citation `comp-lj2thoum` | crème | 900 | **`position: sticky; top: 0`** ; citation centrée en très grandes capitales, source dessous | presse |
| 4 | Journée `comp-lj2olbfi` | **transparent** | 3 691 | 5 photos en quinconce (largeurs de 360 à 917 px), légende horaire en Courier sous chacune (« 5 PM … » jusqu'à « 4 AM … ») | une journée au restaurant |
| 5 | Services `comp-ljfrkg3l` | gris clair | 1 037 | rangée de 4 bouteilles dessinées en haut ; titre à gauche ; 3 services décalés en diagonale (colonne 2 ligne 1, colonne 3 ligne 2, colonne 2 ligne 3) ; bouteilles à droite | offres |
| 6 | Témoignages `comp-ljvlsei6` | gris clair | 893 | photo pleine largeur en haut, puis le titre à gauche et 3 témoignages en colonnes | avis |
| 7 | Réserver `comp-lj1jtqrf` | crème | 821 | petit dessin, titre centré, sous-titre, widget compact sur une ligne (Party size, Date, Time, FIND A TABLE) | conversion |
| 8 | Footer | crème | 570 | voir « Grammaire commune » | |

Captures : 01, 02, 03, 04, 05, 06.

### 1.2 Animations et effets

**Hero.** Aucune animation d'entrée : aucun `animationstart` ni `transitionstart` au chargement. La vidéo est en `autoplay`, `muted`, `loop` et `playsinline`, dure 10,01 s, en 1080p, avec un poster qui disparaît (`opacity: 0`) dès que la vidéo joue. Un contrôle de lecture accessible existe (« Background Play video »). Il n'y a pas de parallaxe : la transformation du fond reste constante sur toute la page.

**« Secret sauce » : dessins animés en boucle.** Ces animations CSS partent au chargement, tournent à l'infini, ne sont pas mises en pause hors écran et ont un délai de 1 ms.

| Élément | Animation | Durée | Mouvement |
|---|---|---|---|
| dessin haut gauche (75 × 111) | `swing` + `wiggle` combinés | 3,5 s et 8 s | balancier ±20° autour d'un pivot situé en haut (`translate(0,-50%) rotate() translate(0,50%)`) + tremblement |
| dessin central (193 × 149) | `swing` | 8 s | balancier ±20°, sortie en `cubic-bezier(0.39,0.575,0.565,1)` |
| dessin bas centre (143 × 70) | `breathe` horizontal | 5 s | `translate3d(±10px, 0, 0)` |
| dessin bord gauche (58 × 88) | `wiggle` | 10 s | rotate 10°, −8°, 6°, −4°, 0 ; translateY −10px à 18 % |
| dessin bas droite (118 × 124) | `breathe` vertical | 5 s | `translate3d(0, ±10px, 0)` |

Paliers de `breathe` : 0 → 25 % (+A) → 75 % (−A) → 100 % (0), avec des courbes sinusoïdales par segment : `cubic-bezier(0.39,0.575,0.565,1)`, puis `(0.445,0.05,0.55,0.95)`, puis `(0.47,0,0.745,0.715)`.

Paliers de `wiggle` : 18 % (10°, −10px), 35 % (−8°), 53 % (6°), 73 % (−4°), 100 % (0).

**Citation épinglée et photos qui passent dessus.** C'est l'effet signature de la page.
- La section 3 est en `position: sticky; top: 0` et fait exactement 100vh.
- La section 4 qui la suit a un fond transparent : ses photos défilent **par-dessus** la citation, qui reste visible entre elles (capture 03).
- La section 5, opaque, finit par la recouvrir.
- Aucun JavaScript ni pin GSAP : c'est du CSS pur.

**Photos de la journée : accélération en sortie.** Une animation WAAPI sur `ViewTimeline` est attachée à chacune des 5 photos, avec sa légende.

| Propriété | Valeur |
|---|---|
| Plage | `rangeStart: cover 65%`, `rangeEnd: cover 80%` |
| Mouvement | `transform: translate(0,0)` vers `translate(0,-400px)` |
| Courbe | `linear` |
| `fill` | `forwards` |

Effet obtenu : quand la photo arrive dans le haut de l'écran, elle remonte 400 px plus vite que le défilement pendant 15 % de la plage `cover`, puis reste décalée.

**Services : titre, blocs et bouteilles.**

| Élément | Déclencheur | Propriétés | Durée | Délai | Courbe |
|---|---|---|---|---|---|
| titre « THE EXPERIENCE » | entrée dans le viewport, une seule fois | `clip-path` de `polygon(0 0,0 0,0 100%,0 100%)` à plein cadre : volet de gauche à droite | 1 200 ms | 0 | `cubic-bezier(0.645,0.045,0.355,1)` |
| 3 blocs de service | entrée, une seule fois | `opacity` 0 → 1 (saut à 0 %) + `translate(0,60px)` → 0 | 300 ms | 0, 100, 200 ms (cascade) | `cubic-bezier(0.445,0.05,0.55,0.95)` |
| bouteilles n° 1 et n° 3 | défilement (`ViewTimeline`) | `rotate` 0 → +36° | liée au défilement | n° 1 : cover 0–35 % ; n° 3 : cover 15–50 % | `linear` |
| 5 autres bouteilles | défilement (`ViewTimeline`) | `opacity` 0 → 1 | liée au défilement | cover 22–32 % | `linear` |

**Témoignages.** Les 3 colonnes ont `floatIn` (opacité, puis 60 px vers le haut) en **1 200 ms, avec 400 ms de délai, en même temps** (sans cascade), courbe `cubic-bezier(0.445,0.05,0.55,0.95)`, déclenchée à l'entrée et une seule fois. La photo pleine largeur au-dessus est statique.

**Réserver une table.** Le widget Wix Table Reservations y est intégré en version compacte (voir §4). Les survols sont décrits au §1.4.

**Footer.** Le dessin de gauche a `breathe` vertical, 5 s, ±10 px, à l'infini.

### 1.3 Mobile (iPhone 13)

- Les mêmes sections s'empilent : hero 664 px, citation 664 px (toujours `sticky`), journée 1 836 px, hauteur totale de 7 747 px.
- **Exactement les mêmes animations** : les 8 boucles, les 12 animations `ViewTimeline` et les apparitions à l'entrée.
- Header : logo et burger seulement (capture 13).

### 1.4 Interactions (survols, transitions de 200 ms)

| Élément | Effet au survol |
|---|---|
| « MENU → », « RESERVATIONS → », « ABOUT US → », liens sociaux | la flèche pivote de 180° (elle pointe à gauche), transition de 0,2 s, mesurée sur tous ces liens ; le texte passe en **gras**, constaté sur le header (capture 14) |
| liens de navigation du footer | couleur noir → brun `rgb(82,64,19)` (durée de transition non mesurée) ; la page courante est déjà en brun |
| burger | icône recolorée en `rgb(26,106,255)`, sans rapport avec la palette du site |
| « FIND A TABLE », « SUBMIT » (bouton bordé) | inversion : fond noir, texte crème, soulignement ; `background-color`, `border-color` et `color` en 0,2 s `ease-in-out` |
| listes déroulantes (« 2 guests », heure) | soulignement |
| champ date | `opacity: 0.7` |

Newsletter : un envoi à vide affiche, côté client, « Enter an email address like example@mysite.com. ». Rien n'est envoyé.

---

## 2. Menu burger (plein écran)

- **Ouverture** : un clic sur le burger ouvre un `div[role=dialog][aria-modal=true]` plein écran, avec un fond gris très clair opaque (capture 07).
- **Aucune animation d'entrée** : `data-animation-name="none"` et l'overlay est complet dès la première mesure, environ 100 ms après le clic. Il n'y a ni fondu ni glissement.
- **Contenu** : 4 liens centrés, empilés (HOME, ABOUT, MENU, RESERVATIONS), en Helvetica capitales d'environ 87 px de hauteur de ligne.
  - La page courante porte `aria-current="page"` et s'affiche en brun.
  - Au survol, le texte passe en brun.
- **Fermeture** : une croix en haut à gauche. L'icône pivote de 0 à 90° en **200 ms `ease`**, **au survol** (corrigé lors de la reproduction du menu) : à la souris, elle apparaît sous le curseur qui vient de cliquer le burger, d'où une rotation dès l'ouverture ; au clavier, elle ne bouge pas. C'est la seule animation du menu. Échap ferme aussi, le clic sur le fond non ; le focus va au premier lien, puis revient au burger.
- Il est présent sur toutes les pages, en desktop comme en mobile.

---

## 3. Page Menu

**Structure.** C'est une seule section de 2 462 px, **en écran partagé** (capture 08).
- **Gauche** : une photo de 720 × 900 px **collée** au défilement. Elle reste à `top: 0` de 600 à 1 200 px de défilement et sort avec la fin de la section.
- **Droite** : une colonne de 640 px avec le titre « MENU » (h1, 33 px), une phrase d'accroche, puis 4 sections : entrées, plats, desserts, vins.
- **Sections** : un titre de 20 px, puis 4 plats, chacun dans une rangée de 111 px. Le nom est en Courier capitales, la description en dessous (deux lignes), le prix aligné à droite.
- **Vins** : prix **à variantes**, avec deux lignes nom/prix (« per glass » et « per bottle »).

**Mesures complémentaires (21/12/2026, 1440 × 900 et 390 × 844, recoupées à 768, 1000, 1024 et 1920).**

| | Desktop (1440) | Mobile (390) |
|---|---|---|
| Écran partagé | 720 / 720, bord à bord (960 / 960 à 1920), dès 768 px | aucun |
| Photo | 720 × 900 (100vh), `sticky; top: 0`, collée de 98 à 1 660 px de défilement | **absente** (masquée) |
| Colonne | x = 760, 640 px ; marges 20 px en haut, 40 px sur les côtés | x = 20, 350 px |
| h1 | 33/41 px | 28/35 px |
| Accroche | 16/22,4 px, 4 px sous le h1 | 14/19,6 px |
| Titre de section | 20/25 px ; 40 px sous l'accroche, puis 30 px entre sections ; 20 px avant les plats | 16/22,4 px ; 40 px, puis 60 px ; 20 px |
| Rangée | 111,2 px : 16 px de marge haut et bas, nom 16/22,4, 12 px, description 16/22,4 | 145,6 px + 30 px d'écart |
| Prix | à droite, sur la ligne du nom, x max = 1 400 | **sous la description, à gauche**, 12 px dessous |
| Prix à variantes | sous la description, nom 14 px à gauche, prix 16 px à droite | idem |

**Widget.** C'est Wix Restaurants « Menus » (app TPA). On y relève ces `data-hook` :
- `menus.container`, `menu.sideImage`, `menu.name`, `menu.description` ;
- `section.container` (×4), `section.name` ;
- `item.container` (×16), `item.name`, `item.description`, `item.price` ;
- `item.priceVariants`, `item.variant`, `variant.name`, `variant.price`.

Une seule carte est affichée, donc **pas d'onglets** et pas de navigation entre sections.

**Animations.** Il n'y a aucune animation d'entrée et aucun effet au survol des plats (styles identiques avant et après). Seul le dessin du footer « respire ».

---

## 4. Page Réservations

**Structure.** Une seule section jaune de 900 px, contenu centré sur environ 1 120 px (captures 09 à 11) :
1. un fil d'Ariane « Home > RESERVATIONS » ;
2. le h1 « MAKE A RESERVATION » (33 px) et un sous-titre ;
3. une ligne de trois champs : **Party size**, **Date** et **Time** ;
4. un filet ;
5. « Choose an available time slot: », puis une **grille de créneaux de 5 colonnes sur 3 lignes** (15 créneaux toutes les 15 minutes, de 7:30 PM à 11:00 PM) ;
6. le bouton bordé **« Reserve Now »**.

**Widget.** C'est Wix Table Reservations (`#table-reservations-page-root`).

| Champ | Composant | Comportement observé |
|---|---|---|
| Party size | `button[role=combobox]` (`dropdown-base`) | options de 1 à 6 guests, 2 par défaut |
| Date | `input[type=text]` + bouton calendrier (`wsr-date-picker`) | calendrier mensuel dans un popover, flèches mois précédent et suivant ; **jours passés grisés**, aujourd'hui marqué d'un disque sombre |
| Time | `button[role=combobox]` | liste d'heures toutes les 15 minutes, de 9:15 PM à 11:45 PM pour le jour même |
| Créneaux | `input[type=radio][name=time-slots]` masqués dans des boîtes (`box-selection-option`) | le créneau égal à l'heure choisie est **présélectionné** |
| Reserve Now | `button[type=submit]` | envoie vers l'étape suivante |

**États d'un créneau** : bordure de 1 px en noir à 60 %, coins droits.
- Repos : fond jaune.
- Survol : fond `rgb(248,248,248)`.
- Sélectionné : fond brun à 10 %, bordure brune à 10 %.

**États de « Reserve Now »** : au repos, fond jaune, texte noir et bordure noire. Au survol, fond noir, texte jaune et souligné.

**Étapes.** L'étape 1 est la sélection décrite ci-dessus. L'étape 2 (coordonnées) n'est **pas observable** sur la démo : « Reserve Now » ouvre une modale centrée avec un voile brun (« Online reservations are currently unavailable / To make a reservation, contact us directly by phone. / Close »). Nous n'avons ni inventé ni supposé les champs de cette étape.

**Version compacte sur l'accueil.** Les mêmes trois champs et un bouton « FIND A TABLE » tiennent sur une ligne, sans grille de créneaux.

**Animations.** La seule animation est le chargeur à trois points du widget (`ThreeDotsLoader…__pulse`, 2 s), visible pendant le chargement.

---

## 5. Page About

**Structure.** Deux sections sur fond gris clair, chacune sur **trois colonnes de 450, 495 et 495 px** (capture 12).
1. Le titre et un sous-titre en capitales ; une photo de portrait de 450 × 626 ; un paragraphe en Courier, le lien « BOOK A TABLE → » et un dessin.
2. Le titre et un dessin ; trois sous-blocs empilés (titre en capitales puis paragraphe) ; une photo de 450 × 634.

**Animations.** Les deux dessins ont `breathe` vertical (5 s, ±**25 px**, à l'infini, en WAAPI). Il n'y a aucune apparition à l'entrée.

**Mesures détaillées** (captures 15 et 16) :

| Élément | 1440 × 900 (x, y, l × h) | 390 × 844 |
|---|---|---|
| section 1 / section 2 | 946 / 926 px de haut | 1257 / 1362 px |
| h1, Helvetica | 22, 135 ; 37 px | 20, 120 ; 28 px |
| sous-titre, Helvetica | 23, 200 ; 20/28 px | 172 ; 17/24 px |
| portrait | 473, 135, 450 × 626 | 20, 273, 340 × 400 |
| paragraphe, Courier | 968, 177, largeur 405 ; 16/22,4 px | 703 ; 15/21 px |
| lien fléché, 18 px | 968, 525 | 1048 |
| dessin 1 | 1296, 577, 76 × 138, à droite | 283, 1089 |
| h2 / dessin 2 | 22, 968 ; 20 px / 22, 1042, 139 × 124 | 1277 ; 17 px / 1287 (chevauche le titre) |
| sous-blocs (h3 Courier 18 px, 10 px, texte, 60 px) | 473, 969, largeur 405 | sous la photo, 1874 |
| seconde photo | 968, 969, 450 × 634 | 20, 1455, 340 × 400 |

Repris sur `/a-propos/` (`src/AboutPage.tsx`).

## 6. Privacy Policy

C'est une page de texte légal (titre, puis paragraphes), sans aucun effet. Elle n'est pas à reprendre telle quelle. En revanche, notre site devra avoir ses mentions légales, ce qui sort du cadre de cet audit.

---

## 7. Tableau récapitulatif des effets

| # | Effet | Page et section | Déclencheur | Propriétés | Durée | Courbe | Décalage | Éléments |
|---|---|---|---|---|---|---|---|---|
| E1 | Vidéo de fond en boucle | Accueil, hero | chargement | lecture vidéo | 10 s, en boucle | — | — | 1 vidéo |
| E2 | `breathe` | Accueil (secret sauce, footer), About, toutes les pages (footer) | chargement, à l'infini | `translate` ±10 px (±25 px sur About), axe x ou y | 5 s | sinus par segment | — | dessins |
| E3 | `swing` | Accueil, secret sauce | chargement, à l'infini | rotation ±20° autour d'un pivot en haut | 3,5 s ou 8 s | `linear` + sortie en `(0.39,0.575,0.565,1)` | — | 2 dessins |
| E4 | `wiggle` | Accueil, secret sauce | chargement, à l'infini | rotation 10/−8/6/−4°, translateY −10 px | 8 s ou 10 s | `linear` | — | 2 dessins |
| E5 | Section épinglée en CSS | Accueil, citation | défilement | `position: sticky; top: 0` + section suivante transparente | — | — | — | 1 section |
| E6 | Accélération en sortie | Accueil, journée | défilement (`ViewTimeline`, cover 65 → 80 %) | `translateY` 0 → −400 px | liée au défilement | `linear` | — | 5 photos et légendes |
| E7 | Volet `revealIn` | Accueil, titre des services | entrée, une fois | `clip-path` de gauche à droite | 1 200 ms | `(0.645,0.045,0.355,1)` | — | 1 titre |
| E8 | `floatIn` court | Accueil, services | entrée, une fois | `opacity` 0 → 1, `translateY` 60 → 0 | 300 ms | `(0.445,0.05,0.55,0.95)` | cascade de 0, 100 et 200 ms | 3 blocs |
| E9 | `floatIn` long | Accueil, témoignages | entrée, une fois | idem | 1 200 ms | idem | 400 ms communs | 3 colonnes |
| E10 | Rotation au défilement | Accueil, services | `ViewTimeline`, cover 0–35 % et 15–50 % | `rotate` 0 → 36° | liée au défilement | `linear` | plages décalées | 2 bouteilles |
| E11 | Fondu au défilement | Accueil, services | `ViewTimeline`, cover 22–32 % | `opacity` 0 → 1 | liée au défilement | `linear` | — | 5 bouteilles |
| E12 | Lien fléché | header, About, footer | survol | flèche `rotate(180deg)` ; texte en gras (header) | 200 ms | — | — | liens d'action |
| E13 | Bouton bordé inversé | réservation, newsletter | survol | fond, texte, soulignement | 200 ms | `ease-in-out` | — | boutons |
| E14 | Lien de navigation | footer, burger | survol ; état page courante | couleur → brun | non mesurée | — | — | liens |
| E15 | Menu plein écran | toutes les pages | clic | apparition sans animation ; croix 0 → 90° au survol | 200 ms (croix) | `ease` | — | overlay |
| E16 | Image collée en écran partagé | Menu | défilement | conteneur collant, image de 720 × 900 | — | — | — | 1 photo |
| E17 | Grille de créneaux | Réservations | clic | radio stylé : repos, survol, sélectionné | 200 ms | `ease-in-out` | — | 15 boîtes |

---

## 8. Correspondance avec notre site

Notre page reprend déjà la même trame : les mêmes sections dans le même ordre, mais **aucune animation au défilement** en dehors du hero et de la Carte Secrète (`grep gsap` : `SmoothScroll`, `Nav`, `Act1HeroCanvas` et `Act4SecretMenu` uniquement).

| Fleur | Chez nous | État |
|---|---|---|
| Hero : vidéo en boucle + bandeau | `Act1HeroCanvas.tsx` (vol en boucle, bandeau bleu, bouton pause) | **fait**, en plus riche (intro, `prefers-reduced-motion`) |
| Secret sauce : aplat, dessins, trois colonnes | `House.tsx` (aplat bleu, `Doodles`, trois colonnes) | structure faite ; **les boucles E2 à E4 manquent** |
| Citation épinglée (E5) | rien | à créer ; une vraie citation existe : `reviews.mentions[0]` |
| Journée : 5 photos avec horaires (E6) | `Day.tsx` (5 photos en quinconce, légendes horaires) | structure faite ; **E6 manque** |
| Services : titre, diagonale, bouteilles (E7, E8, E10, E11) | `Offers.tsx` (titre, 3 offres en diagonale, dessins) | structure faite ; **animations manquantes** |
| Témoignages (E9) | `Reviews.tsx` | structure faite ; **E9 manque** |
| Réserver une table : widget compact | `Act5Footer.tsx` `#reserver` : téléphone et itinéraire | réservation **par téléphone** (05 56 44 37 34, branche `content/telephone`) ; pas de widget en ligne pour l'instant (§10) |
| Footer : dessin qui respire | `Act5Footer.tsx` + `Swallow` | E2 manque |
| Menu burger plein écran (E15) | `NavOverlay.tsx`, ouvert par le burger de `Nav.tsx` ; barre d'action mobile conservée | **fait** |
| Page Menu en écran partagé (E16) | `CartePage.tsx`, page `/carte/` | **fait** (la modale `FullMenuModal` a été supprimée) |
| Page Réservations (E17) | rien | dépend du service choisi (§10) |
| Survols E12 à E14 | `Nav.tsx` : soulignement qui se trace ; flèches en `translate-x-1` | équivalent maison, à harmoniser (P3) |

---

## 9. Plan priorisé

Difficulté : **S** = moins d'une demi-journée, **M** = une à deux journées, **L** = plus. Priorité : **P1** = forte valeur à faible risque, **P2** = ensuite, **P3** = optionnel.

### 9.1 Socle : `src/lib/motion.ts` (P1 · S), préalable à tout le reste

Un seul module contient les courbes de Fleur traduites en GSAP et les helpers. Tout passe par `gsap.matchMedia()`, de sorte que **rien n'est créé** sous `prefers-reduced-motion: reduce` : le contenu s'affiche directement dans son état final. Chaque composant appelle ces helpers dans `gsap.context(() => …, ref)` et fait `ctx.revert()` au démontage (règle de `CLAUDE.md`).

```ts
// Correspondance des courbes mesurées sur Fleur → GSAP
export const EASE = {
  float: 'sine.inOut',   // cubic-bezier(0.445,0.05,0.55,0.95)
  reveal: 'power2.inOut', // cubic-bezier(0.645,0.045,0.355,1) (cubique)
  out: 'sine.out',        // cubic-bezier(0.39,0.575,0.565,1)
}

/** Position ScrollTrigger équivalente à `cover p` d'une ViewTimeline : 0 = le haut de l'élément touche le bas de l'écran, 1 = son bas quitte le haut. */
export const cover = (el: HTMLElement, p: number) => () =>
  `top ${innerHeight - p * (innerHeight + el.offsetHeight)}px`

const MOTION = '(prefers-reduced-motion: no-preference)'
export const withMotion = (fn: () => void) => {
  const mm = gsap.matchMedia()
  mm.add(MOTION, fn)
  return mm // mm.revert() au démontage
}
```

### 9.2 Actions

| # | Effet | Où chez nous | Comment (GSAP, ScrollTrigger) | Réduction de mouvement | Diff. | Prio. |
|---|---|---|---|---|---|---|
| 1 | **Apparition à l'entrée** E8 et E9 (`floatIn`) | `Offers.tsx` (3 offres, cascade de 0,1 s), `Reviews.tsx` (mentions et colonnes, 1,2 s, délai 0,4 s), texte de `House.tsx`, colonnes de `Act5Footer.tsx` | `gsap.from(items, { autoAlpha: 0, y: 60, duration: 0.3, ease: EASE.float, stagger: 0.1, scrollTrigger: { trigger, start: 'top 85%', once: true } })` ; pour les avis, `duration: 1.2, delay: 0.4` sans cascade | rien n'est créé : contenu visible d'emblée | S | **P1** |
| 2 | **Volet sur les titres** E7 | `h2` d'`Offers.tsx` (« Ce qu'on sert »), `Reviews.tsx`, `House.tsx` | `gsap.fromTo(h2, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.2, ease: EASE.reveal, scrollTrigger: { trigger: h2, start: 'top 85%', once: true } })` | titre plein | S | **P1** |
| 3 | **Dessins vivants** E2 à E4 | `House.tsx` (Swallow, Wok, Chili, RiceBowl), `Offers.tsx`, `Act5Footer.tsx` (Swallow) | une prop `motion?: 'breathe-x' \| 'breathe-y' \| 'swing' \| 'wiggle'` sur les `Doodles`, avec des timelines `repeat: -1, yoyo: true` : breathe `x` ou `y` ±10 px en 5 s, `sine.inOut` ; swing `rotation: ±20`, `transformOrigin: '50% 0%'`, 3,5 à 8 s ; wiggle en keyframes 10/−8/6/−4/0°. **Mieux que Fleur** : mise en pause hors écran (`ScrollTrigger.create({ trigger, onToggle: s => tl.paused(!s.isActive) })`). Le tracé reste unique et en `currentColor`, conformément à `CLAUDE.md` | dessins immobiles | S | **P1** |
| 4 | **Citation épinglée et photos qui passent dessus** E5 | nouveau bloc au début de `Day.tsx` (ou nouveau composant `PressQuote.tsx` inséré avant `Day` dans `App.tsx`) | CSS seulement : un conteneur commun avec la citation en `sticky top-0 h-svh` et les photos de `Day` au-dessus (`relative z-10`, fond transparent). La section suivante (`Offers`, fond `mist` opaque) la recouvre. **Pas de pin GSAP** ; c'est compatible avec Lenis (scroll natif) et ce n'est pas le hero, donc la règle « pas de pin » du hero ne s'applique pas. **Contenu** : seule la citation réelle de `reviews.mentions[0]` (verbatim, avec source et lien). Ne pas inventer de citation de presse. À décider : la déplacer de `Reviews` ou la garder aux deux endroits | identique : le sticky n'est pas une animation | M | **P1** |
| 5 | **Accélération en sortie des photos** E6 | `Day.tsx`, chaque `<li>` | `gsap.to(li, { y: -400, ease: 'none', scrollTrigger: { trigger: li, start: cover(li, 0.65), end: cover(li, 0.80), scrub: true, invalidateOnRefresh: true } })`. Réduire à environ −200 px sous 768 px (`matchMedia`) | aucun décalage | S | **P1** (avec n° 4) |
| 6 | **Dessins liés au défilement** E10 et E11 | `Offers.tsx` (Chili, RiceBowl, Wok) | rotation : `gsap.to(chili, { rotation: '+=36', ease: 'none', scrollTrigger: { trigger: chili, start: cover(chili, 0), end: cover(chili, 0.35), scrub: true } })` ; fondu : `gsap.from(el, { autoAlpha: 0, ease: 'none', scrollTrigger: { start: cover(el, 0.22), end: cover(el, 0.32), scrub: true } })` | dessins fixes, visibles | S | P2 |
| 7 | **Carte en écran partagé avec photo collée** E16 (**fait** : page `/carte/`, `CartePage.tsx`, sans boutons de saut ; le plan initial était :) | `FullMenuModal.tsx` | sur desktop, faire passer le `<dialog>` en plein écran avec deux colonnes : à gauche `PhotoFrame` en `sticky top-0 h-dvh` (photo du shooting ou « Photo à venir », jamais une photo d'emprunt présentée comme la nôtre), à droite la liste actuelle. Les boutons de saut par section restent (Fleur n'en a pas, mais notre carte prévoit jusqu'à 6 sections). Garder le tiroir en mobile. Le prix à variantes de Fleur (verre et bouteille) n'est à ajouter que si la vraie carte en a | transition `translate` déjà en `motion-reduce:transition-none` | M | P2 |
| 8 | **Bloc « Réserver » compact** avant le footer (section 7 de Fleur) | `Act5Footer.tsx` `#reserver`, ou nouveau `Reserve.tsx` | structure : titre centré, phrase, une rangée d'actions. Action : « Appeler pour réserver » (`tel:`), puis l'itinéraire. Pas de grille de créneaux (§10) | — | S | P2 |
| 9 | **Lien fléché, version Fleur** E12 | `Nav.tsx`, liens « → » d'`House`, d'`Offers` et du footer | aujourd'hui, soulignement qui se trace et flèche décalée de 4 px. Option Fleur : flèche qui pivote (`group-hover:rotate-180`, 200 ms). **Déconseillé** : le passage en gras, qui décale la mise en page en Courier Prime. Garder notre soulignement | `motion-reduce:transition-none` | S | P3 |
| 10 | **Menu plein écran** E15 | `Nav.tsx`, nouveau `NavOverlay.tsx` | `<dialog>` natif (comme `FullMenuModal`, avec `useDialog`) sur papier : liens `font-display` capitales géants, section courante en `text-cobalt` (via les `ScrollTrigger` déjà présents dans `Nav`), croix 0 → 90° en 200 ms. Pas d'animation d'entrée, comme Fleur. À arbitrer avec la barre d'action mobile existante, qui sert déjà de navigation au pouce | rien à couper | M | P3 |
| 11 | **Mise en page en trois colonnes** façon About (portrait au centre) | `House.tsx` ou section « Jing & Chen » | grille `md:grid-cols-[0.9fr_1fr_1fr]` : texte, portrait (`PhotoFrame` « Photo à venir · Jing & Chen »), texte | — | S | P3 (attend le shooting) |

**Ordre conseillé** : socle 9.1, puis 1, 2 et 3 (un seul lot, environ une journée), puis 4 et 5 (un lot), puis 6, puis 7. Après chaque lot, appeler `ScrollTrigger.refresh()` si la hauteur change. Vérifier aussi que l'ouverture de la Carte Secrète, qui fait déjà un `refresh()`, recale les déclencheurs ajoutés en aval.

**À ne pas reprendre**
- Le header transparent : nos contenus passeraient sous le texte. Le nôtre est sur papier, ce qui est plus lisible.
- La couleur de survol du burger (`rgb(26,106,255)`).
- Les témoignages d'exemple de Fleur. Notre règle reste : avis réels uniquement, et exemples en dev seulement.
- Le passage en gras au survol.
- Les boucles qui tournent hors écran.

---

## 10. À part : ce qui demande un service externe

**Mise à jour (24/12/2026) :** une démo sur mesure existe pour comparer, hors du site publié (`docs/reservation-poc.md`).

**Décision du propriétaire (21/12/2026).** Fleur s'appuie sur les solutions intégrées de Wix : Wix Table Reservations pour la réservation, observée ici, et, d'après le propriétaire, la solution de click & collect de Wix. Aucune page de commande n'est liée dans la démo, donc ce module n'a pas été audité. **Pour l'instant, L'Hirondelle reste un site custom** : la réservation passe par le téléphone, sans module en ligne ni click & collect. Si les gérants tiennent à la réservation en ligne ou au click & collect, le site passera sur Wix pour utiliser ces modules natifs. Les lignes « TheFork, Zenchef, Google » ci-dessous ne restent que comme alternatives, si l'on gardait le site custom.

| Besoin | Options | Ce qu'il faut de notre côté | Ce qu'il faut du client |
|---|---|---|---|
| **Réservation en ligne** (équivalent de la page Reservations : couverts, date, heure, créneaux) | **TheFork** (widget ou lien de réservation fourni par TheFork) ; **Zenchef** (module de réservation intégrable, fourni par Zenchef) ; **Réserver avec Google** (bouton sur la fiche Google, alimenté par un partenaire de réservation) | un lien « Réserver → » ou une modale contenant le widget du fournisseur. **Ne pas reconstruire** la grille de créneaux nous-mêmes : sans backend, elle mentirait sur les disponibilités | choix du fournisseur, compte, conditions et coûts (à vérifier auprès de chaque fournisseur ; non chiffrés ici) |
| **Réservation par téléphone** (**solution retenue**) | lien `tel:` | fait sur la branche `content/telephone` : `contact.phone` = 05 56 44 37 34, ce qui active le header, la barre d'action mobile, le hero et le footer | — |
| **Click & collect** | solution Wix (d'après le propriétaire) | rien pour l'instant : hors périmètre du site custom | décision des gérants ; si oui, passage sur Wix |
| **Itinéraire** | Google Maps | déjà fait (`contact.mapsHref`) | — |
| **Newsletter** (footer de Fleur) | service d'e-mailing | formulaire et validation côté client (Fleur : message d'erreur si e-mail vide) | n'existe pas dans le copywriting : **ne pas l'ajouter** sans demande |
| **Carte gérée en ligne** (Fleur utilise Wix Restaurants Menus) | — | inutile : la carte vit dans `content.ts`, notre source de vérité | — |

---

## Annexe : captures (`docs/fleur-audit/`)

| Fichier | Contenu |
|---|---|
| `01-accueil-hero.png` | hero : vidéo et bandeau |
| `02-accueil-dessins-animes.png` | section « secret sauce », dessins en boucle |
| `03-accueil-citation-epinglee.png` | citation collée, photo de la journée passant par-dessus |
| `04-accueil-services-bouteilles.png` | services en diagonale, bouteilles animées au défilement |
| `05-accueil-temoignages.png` | photo pleine largeur et témoignages |
| `06-accueil-reserver-une-table.png` | widget de réservation compact |
| `07-menu-burger-plein-ecran.png` | menu plein écran, page courante en brun |
| `08-page-menu-image-collee.png` | page Menu en écran partagé, image collée |
| `09-reservation-formulaire.png` | page Réservations : champs et grille de créneaux |
| `10-reservation-calendrier.png` | calendrier, jours passés grisés |
| `11-reservation-indisponible.png` | modale « Online reservations are currently unavailable » |
| `12-page-about.png` | About en trois colonnes |
| `13-accueil-mobile.png` | accueil en mobile (iPhone 13) |
| `14-survol-lien-header.png` | « MENU → » au repos, à 100 ms puis à 700 ms de survol |
| `15-page-about-complete.webp` | About entière en 1440 px |
| `16-page-about-mobile.webp` | About entière en 390 px |
