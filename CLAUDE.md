# CLAUDE.md — L'Hirondelle (Bordeaux)

Ce fichier définit les règles strictes de **Direction Artistique (DA)** et d'**Architecture Technique** pour le site vitrine du restaurant **L'Hirondelle** (43 Quai Richelieu, Bordeaux).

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

### Palette de couleurs
Définir ces tokens dans Tailwind / CSS variables :
**Direction : néo-bistro bordelais × porcelaine chinoise.** Fond porcelaine net, cobalt électrique de la façade en grand, rouge piment pour agir. Rien de terne : pas de voile brun ni de vignette.
- `--color-paper` : `#F7F4EE` (porcelaine émaillée ; grain SVG léger à 10 %, sans vignette)
- `--color-cobalt` : `#1E3BC8` (le bleu de la façade : titres, chinois, labels, calligraphie **et fond du Footer** ; 7,6:1 avec la porcelaine)
- `--color-vermilion` : `#C8281E` (piment / sceau 秘 uniquement ; **jamais un bouton** : toutes les actions sont cobalt, aplat porcelaine sur fond cobalt)
- `--color-ink` / `--color-ink-soft` : `#1C1F26` / `#3A3D45` (encre de lecture des paragraphes)
- `--color-ink-muted` : `#1E3BC8` à 90 % d'opacité pour les surtitres et métadonnées (5,4:1 ; en dessous, contraste insuffisant), 18 px minimum.
- `--color-night` : `#192E8A` (bleu façade à l'ombre, mesuré sur la corniche : Carte Secrète ouverte, texte porcelaine). La navbar prend le cobalt sur le Footer, ce bleu sur la Carte Secrète ouverte.

### Typographie (Google Fonts)
- **Titres (h1, h2, noms de plats, wordmark) et phrases italiques :** `Soria` (`font-serif`, Didone Art nouveau, licence SIL OFL ; fichier `public/fonts/Soria.ttf` ; pas d'italique dessinée ; une seule graisse : jamais `font-medium`)
- **Texte courant, labels, nav, boutons :** `Satoshi` (Fontshare, gratuite en commercial ; `public/fonts/Satoshi-Variable.ttf`, graisses 300–900 ; `font-sans` et `font-caps`)
- **Caractères chinois :** tous au pinceau `Ma Shan Zheng` (`font-cn` et `font-brush`, une seule graisse : jamais `font-medium`/`font-bold`), chargée réduite aux caractères du site via `__CN_FONT_TEXT__` (`vite.config.ts`) ; `Noto Serif SC` en repli si un caractère manque

### Traitement des Assets (*Shui-Mo* / Aquarelle)
- **Fusion sur fond clair (`#F7F4EE`) :** Tous les assets sur fond blanc pur (`.webp` et `<canvas>` du Hero) **DOIVENT** avoir `mix-blend-multiply` (et `contrast-[1.03]` si nécessaire) pour que le fond blanc disparaisse totalement sur le papier. **Jamais de multiply sur un fond bleu** (cobalt ou nuit : l'aquarelle noircit) : sur fond bleu, poser l'illustration dans un encart `bg-paper` (ex. plan du Footer).
- **Pas de vignette :** le voile brun ternissait la porcelaine (et par section, il créait des coutures).
- **Assets transparents (`.png`) :** `sceau-secret.png` et `piment-icone.png` sont déjà détourés. **Ne pas** appliquer `mix-blend-multiply` dessus lorsqu'ils sont posés sur le fond bleu cobalt `#1E3BC8`.
- **Zéro effet "carte SaaS" :** Pas de `box-shadow` lourdes, pas de bordures arrondies génériques autour des plats. Les illustrations aquarelles doivent flotter organiquement sur le papier.

---

## 3. Structure du Projet & Mapping des Assets

```text
src/
├── components/
│   ├── SmoothScroll.tsx        # Instance globale unique Lenis <-> GSAP
│   ├── Nav.tsx                 # Header permanent (visible dès l'intro) : La Carte, Horaires & Accès, Réserver (si numéro) + barre d'action mobile
│   ├── FullMenuModal.tsx       # Carte complète : Menus, Entrées, Plats, Riz & Accompagnements, Options Végé, Desserts & Thés
│   ├── InkTitle.tsx            # Contenu des titres de section (seconde ligne en italique), sans animation
│   ├── acts/
│   │   ├── Act1HeroCanvas.tsx  # Intro auto-play (canvas 2D) puis hero fixe 100svh
│   │   ├── Act2HunanStory.tsx  # Titre + aquarelle piments-hunan.webp + récit de Jing & Chen
│   │   ├── Act3Dishes.tsx      # La Table : 3 plats en grille éditoriale (3 colonnes, empilées sur mobile)
│   │   ├── Act4SecretMenu.tsx  # Sceau interactif + bascule bleu façade à l'ombre #192E8A
│   │   ├── Reviews.tsx         # Preuve sociale (note Google + 3 avis, placeholders marqués) + théière
│   │   └── Act5Footer.tsx      # Fond cobalt (la façade) : plan shui-mo en encart papier, horaires, accès tram, Appeler (si numéro) / Itinéraire
│   ├── ShowDishModal.tsx       # « Montrer en salle » : nom chinois en très grand (<dialog>, data-lenis-prevent)
├── data/
│   └── content.ts              # Données typées extraites de docs/copywriting_complet_l_hirondelle.md
└── App.tsx
```

### Assets disponibles dans `public/`
- `public/intro/vol.mp4` (vol de l'intro, 5 s, ~1,2 Mo, sans son) et `public/intro/hero.webp` (sa dernière image, visuel fixe du hero)
- Générés depuis `sources/video/video.mp4` par `node scripts/prepare-intro.mjs` (requiert `ffmpeg`) : accélération ×2, papier remonté au blanc pur pour le multiply. L'ancienne vidéo est gardée en `sources/video/video-v1.mp4` (hors de `public/` : non déployées)
- `public/assets/piments-hunan.webp` (Acte 2)
- `public/assets/yi-wan-xiang.webp` (Acte 3)
- `public/assets/shui-zhu-yu.webp` (Acte 3)
- `public/assets/mei-cai-kou-rou.webp` (Acte 3)
- `public/assets/poulet-croustillant.webp` (Acte 3)
- `public/assets/bar-marmite.webp` (Acte 3)
- `public/assets/sceau-secret.png` (Acte 4 — fond transparent)
- `public/assets/piment-icone.png` (Acte 4 — fond transparent)
- `public/assets/theiere.webp` (Acte 5)
- `public/assets/plan-bordeaux.webp` (Acte 5)
- Les `.webp` ci-dessus sont générés depuis `sources/img/` (sources) par `node scripts/prepare-assets.mjs` (rognage du blanc + redimensionnement), ainsi que `sceau-secret.png` et `piment-icone.png` (sources déjà en alpha : rognage + redimensionnement)
- `public/assets/ink-blot.png` : tache d'encre servant de `mask-image` aux révélations de l'Acte 3 (`node scripts/make-ink-blot.mjs`)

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
- **Ratio :** Dessiner la vidéo en `object-contain` logique (ne jamais déformer le `16:9`) ; le cadrage glisse vers la devanture pendant le vol (×0.75 décalé à droite sur desktop, ×1.5 sur mobile).
- **Chargement :** la `<video>` (muette, `playsinline`, invisible dans le DOM pour iOS) démarre au montage ; sa première image est dessinée dès `loadeddata`. Une seule vidéo pour desktop et mobile.
- **Pas de scroll-scrubbing ni de pin :** le hero est une section fixe de `100svh` ; le scroll vers l'Acte 2 est immédiat.
- **Intro auto-play (~3 s, vidéo ×1,6) :** le cadrage, l'apparition du hero et l'atterrissage se calent sur son `currentTime` (si elle bufferise, tout l'attend). Le premier geste (molette, toucher, touche) atterrit aussitôt ; `lockScroll` n'empêche que le défilement sous le vol. À la fin, `hero.webp` (identique à la dernière image) prend le relais (zéro saut). Le header est visible dès la première image ; à ~70 % du vol : fondu du titre, du repère et des CTA. Bouton « Passer l'intro ». Délai de secours de 3 s : lecture pas démarrée (réseau lent, lecture auto bloquée par l'économie d'énergie iOS) → on atterrit directement.
- **Une fois par session** (`src/lib/intro.ts`, `sessionStorage`), position de scroll non restaurée au rechargement ; sautée sur un lien profond (`#ancre`) : le visiteur arrive directement sur la section visée.
- **Accessibilité (`prefers-reduced-motion`) :** pas d'intro, dernière frame et hero complet affichés d'emblée.

### C. Acte 3 — La Table (`Act3Dishes.tsx`)
- 3 plats accessibles seulement (Yi Wan Xiang, Poulet croustillant, Bar en marmite), aucun doublon avec la Carte Secrète.
- Grille éditoriale : 3 colonnes sur desktop (filets verticaux), empilées sur mobile. Aquarelle visible d'emblée en `mix-blend-multiply` (jamais derrière un survol), nom chinois, nom, repères utiles (piment, « À partager », « Option végé »), description, prix en pointillé de carte. Pas de numérotation. Bandeau « Formules & Sur place » sous les plats.
- Prix absents = rien d'affiché (jamais de crochet « à confirmer » visible) ; repères en Satoshi semi-gras séparés par « · » (pas de badges encadrés) ; lien « Voir toute la carte » → `FullMenuModal`.
- Attribut `loading="lazy"` et `decoding="async"` sur toutes les images sous la ligne de flottaison.

### D. Acte 4 — La Carte Secrète (`Act4SecretMenu.tsx`)
- **État verrouillé (par défaut) :** Fond porcelaine `#F7F4EE`, accroche éditoriale et bouton contenant `sceau-secret.png`.
- **Interaction :** Au clic sur le sceau, déclencher une animation tactile (effet de tampon / léger `scale`) suivie d'une transition fluide vers le fond bleu `#192E8A` et texte porcelaine.
- **Pas d'image qui suit le curseur** sur le fond bleu nuit : mise en page purement typographique.
- **« Montrer en salle » :** chaque plat est cliquable et ouvre `ShowDishModal`. Encart « Le réflexe du Hunan » avant la liste.
- **Contenu déverrouillé :** guide à montrer en salle (« Demandez la carte chinoise… »), plats d'initiés uniquement, avec prix. Afficher les plats typés avec le nom chinois en grand (`Noto Serif SC`), le nom français, la jauge de piment (répétition de `piment-icone.png` de 1 à 3 fois) et le « Mot de la cuisine ».
- Appeler `ScrollTrigger.refresh()` après l'ouverture de la Carte Secrète si la hauteur du DOM change, afin de ne pas décaler les triggers de l'Acte 5.

---

## 5. Protocole de Travail pour Claude

1. **Développement incrémental :** Construire le site **acte par acte** (Acte 1 → validation → Acte 2, etc.). Ne pas tout générer d'un seul bloc.
2. **Zéro texte inventé :** Importer tous les textes depuis `src/data/content.ts` rempli à partir de `docs/copywriting_complet_l_hirondelle.md`.
3. **Code propre :** Composants fonctionnels TypeScript strictement typés, pas de `any`, pas de styles inline inutiles si faisable en classes Tailwind.