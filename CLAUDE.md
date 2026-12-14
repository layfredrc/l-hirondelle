# CLAUDE.md — L'Hirondelle (Bordeaux)

Ce fichier définit les règles strictes de **Direction Artistique (DA)** et d'**Architecture Technique** pour le site vitrine du restaurant **L'Hirondelle** (43 Quai Richelieu, Bordeaux).

> **Sources de vérité obligatoires :**
> - Textes définitifs (zéro *Lorem Ipsum*) : `docs/copywriting_complet_l_hirondelle.md`

---

## 1. Stack Technique

- **Framework :** Vite + React 18/19 + TypeScript (strict mode)
- **Styling :** Tailwind CSS
- **Scroll & Animations :** `lenis` + `gsap` (`ScrollTrigger`)
- **Rendu Hero :** HTML5 `<canvas>` 2D haute densité (séquence d'images WebP)

---

## 2. Direction Artistique (Règles Non-Négociables)

### Palette de couleurs
Définir ces tokens dans Tailwind / CSS variables :
- `--color-paper` : `#F4EFE6` (Fond principal — Pierre de Bordeaux / Papier de riz)
- `--color-cobalt` : `#1E3BC8` (Encre principale, typographie, fond de l'Acte 4)
- `--color-vermilion` : `#C8281E` (Accent subtil — sceau, piments, détails)
- `--color-ink-muted` : `#1E3BC8` à 70–80 % d'opacité pour les surtitres et métadonnées.

### Typographie (Google Fonts)
- **Titres (Editorial Serif) :** `Cormorant Garamond` ou `Playfair Display`
- **Labels, nav, boutons :** `Cormorant SC` (petites capitales, jamais de `uppercase` espacé). **Texte courant :** `Cormorant Garamond` (police racine, plus de sans-serif sur le site)
- **Caractères chinois :** `Noto Serif SC` (poids 500–700, utilisé pour les noms de plats et le caractère `秘`)

### Traitement des Assets (*Shui-Mo* / Aquarelle)
- **Fusion sur fond clair (`#F4EFE6`) :** Tous les assets sur fond blanc pur (`.webp` et `<canvas>` du Hero) **DOIVENT** avoir `mix-blend-multiply` (et `contrast-[1.03]` si nécessaire) pour que le fond blanc disparaisse totalement sur le papier `#F4EFE6`.
- **Assets transparents (`.png`) :** `sceau-secret.png` et `piment-icone.png` sont déjà détourés. **Ne pas** appliquer `mix-blend-multiply` dessus lorsqu'ils sont posés sur le fond bleu cobalt `#1E3BC8`.
- **Zéro effet "carte SaaS" :** Pas de `box-shadow` lourdes, pas de bordures arrondies génériques autour des plats. Les illustrations aquarelles doivent flotter organiquement sur le papier.

---

## 3. Structure du Projet & Mapping des Assets

```text
src/
├── components/
│   ├── SmoothScroll.tsx        # Instance globale unique Lenis <-> GSAP
│   ├── Nav.tsx                 # Header permanent : La Carte (modale), Accès, Réserver
│   ├── FullMenuModal.tsx       # Carte complète (<dialog>, data-lenis-prevent)
│   ├── InkTitle.tsx            # Titres de section encrés lettre à lettre à l'entrée (même geste que le hero)
│   ├── CursorPreview.tsx       # Aquarelle qui suit la souris, Carte Secrète (left/top, jamais transform : multiply)
│   ├── acts/
│   │   ├── Act1HeroCanvas.tsx  # Canvas 2D pinné au scroll
│   │   ├── Act2HunanStory.tsx  # Titre + aquarelle piments-hunan.webp + récit de Jing & Chen
│   │   ├── Act3Dishes.tsx      # La Table : 3 plats en carte de restaurant (aquarelle + nom ··· prix)
│   │   ├── Act4SecretMenu.tsx  # Sceau interactif + bascule #1E3BC8
│   │   └── Act5Footer.tsx      # Plan shui-mo, théière, infos & CTA
├── data/
│   └── content.ts              # Données typées extraites de docs/copywriting_complet_l_hirondelle.md
└── App.tsx
```

### Assets disponibles dans `public/`
- `public/frames/desktop/frame_001.webp` → `frame_120.webp` (1280px)
- `public/frames/mobile/frame_001.webp` → `frame_060.webp` (1024px)
- Générées depuis `public/assets/video/video.mp4` : `swift scripts/extract-frames.swift <video> <tmp> 120` puis `node scripts/prepare-frames.mjs <tmp>` (étalonne le papier crème de la vidéo en blanc pur pour le multiply)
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
- Les `.webp` ci-dessus sont générés depuis `public/assets/img/` (sources) par `node scripts/prepare-assets.mjs` (rognage du blanc + redimensionnement), ainsi que `sceau-secret.png` et `piment-icone.png` (sources déjà en alpha : rognage + redimensionnement)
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
- **Ratio :** Dessiner les frames en `object-contain` logique centré (ne jamais déformer le `16:9`).
- **Chargement LCP :** Charger et dessiner `frame_001.webp` en priorité absolue dès le montage, puis précharger le reste en arrière-plan.
- **Responsive :** Basculer sur `/frames/mobile/` si `window.innerWidth < 768`.
- **Pin court :** `end: '+=120%'` (220 vh au total). L'Acte 2 remonte de `-14svh` sous le pin : recalculer ce chevauchement si le pin change.
- **Accessibilité (`prefers-reduced-motion`) :** Si l'utilisateur active la réduction des animations, désactiver le `pin` et afficher directement la dernière frame (devanture + titre visible).

### C. Acte 3 — La Table (`Act3Dishes.tsx`)
- 3 plats accessibles seulement (Yi Wan Xiang, Poulet croustillant, Bar en marmite), aucun doublon avec la Carte Secrète.
- Mise en page de carte imprimée : aquarelle à gauche (au-dessus sur mobile), nom ··· prix en points de conduite, nom chinois, description. Pas de numérotation ni d'étiquettes.
- Prix absents = `PRICE_TBC` ; bouton « Voir toute la carte » → `FullMenuModal`.
- Attribut `loading="lazy"` et `decoding="async"` sur toutes les images sous la ligne de flottaison.

### D. Acte 4 — La Carte Secrète (`Act4SecretMenu.tsx`)
- **État verrouillé (par défaut) :** Fond `#F4EFE6`, accroche éditoriale et bouton contenant `sceau-secret.png`.
- **Interaction :** Au clic sur le sceau, déclencher une animation tactile (effet de tampon / léger `scale`) suivie d'une transition fluide vers le fond `#1E3BC8` et texte `#F4EFE6`.
- **Contenu déverrouillé :** guide à montrer en salle (« Demandez la carte chinoise… »), plats d'initiés uniquement, avec prix. Afficher les plats typés avec le nom chinois en grand (`Noto Serif SC`), le nom français, la jauge de piment (répétition de `piment-icone.png` de 1 à 3 fois) et le « Mot de la cuisine ».
- Appeler `ScrollTrigger.refresh()` après l'ouverture de la Carte Secrète si la hauteur du DOM change, afin de ne pas décaler les triggers de l'Acte 5.

---

## 5. Protocole de Travail pour Claude

1. **Développement incrémental :** Construire le site **acte par acte** (Acte 1 → validation → Acte 2, etc.). Ne pas tout générer d'un seul bloc.
2. **Zéro texte inventé :** Importer tous les textes depuis `src/data/content.ts` rempli à partir de `docs/copywriting_complet_l_hirondelle.md`.
3. **Code propre :** Composants fonctionnels TypeScript strictement typés, pas de `any`, pas de styles inline inutiles si faisable en classes Tailwind.