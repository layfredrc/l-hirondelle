# L'Hirondelle — Copywriting & Contenus (5 Actes)

Ce document contient l'ensemble des textes définitifs à intégrer dans le site vitrine de **L'Hirondelle** (43 Quai Richelieu, Bordeaux). Ton : éditorial, chaleureux, sobre et complice.

> **Refonte « Bistro bleu » (21/12/2026) :** ton court, sec, factuel (carte de bistro), plus de récit. Les textes en vigueur sont dans `src/data/content.ts` ; les blocs ci-dessous qui les contredisent sont remplacés par ceux-ci :
>
> * **Bandeau du hero :** `L'Hirondelle.` / `Cuisine du Hunan` · `Au 43 Quai Richelieu, face à la Garonne.` · `Jing et Chen cuisinent le Hunan comme chez eux : piment franc, riz blanc, plats à partager.` · `Menu dès 20,90 €. Options végé.`
> * **La maison :** `La maison de Jing & Chen` · `Jing et Chen étaient chimistes. Contre l'avis de leurs familles, ils ont tout lâché pour ouvrir leur table au bord de la Garonne. Le piment se dose à la demande, du doux au très relevé.`
> * **La maison, lien :** `À propos` (vers `/a-propos/`)
> * **Page « À propos » :** `À propos de L'Hirondelle` · sous-titre et textes repris mot pour mot de l'Acte 2 (« Du Hunan à Bordeaux, le goût sans détour. », « Derrière la devanture bleue… », « Ici, le piment… », « Une table de cœur… »), du texte de « La maison » et du « réflexe du Hunan » ; titre `Cuisine du Hunan`, intitulés `Piment franc` / `Riz blanc` / `Plats à partager` (bandeau du hero).
> * **La journée (légendes) :** `12 h · Le service du midi commence` · `13 h · Le wok, à feu vif` · `19 h · Le piment, frais et entier` · `20 h · Un plat à partager, du riz blanc` · `21 h · La terrasse, Quai Richelieu` (photos d'emprunt marquées « Photo d'illustration » jusqu'au shooting)
> * **Ce qu'on sert :** La carte / La Carte Secrète / Formules (textes dans `offers`).
> * **Page La carte (`/carte/`) :** `La Carte` · `Piment dosé à la demande, du doux au très relevé` · plats dans `fullMenu` · plat sans prix connu : `Prix à venir`. Noms, prix et composition des menus à 20,90 € et 25,90 € : cartes envoyées par la patronne le 23/12/2026, orthographe corrigée.
> * **Avis :** `Ils en parlent` · mention : `« Franchement, un des meilleurs plats de ma vie. »` — Le Guide Ultime, sur le Yi Wan Xiang (reel Instagram instagram.com/reel/Dgml_WHo1vj, citation verbatim ; le reel est intégré dans « Ils en parlent ») · reel de Chi Fan Paris (Handa Cheng, @chifan_paris, instagram.com/reel/DdWk-sdsR0V), « sur L’Hirondelle », intégré à côté, sans citation · avis Google : emplacements vides, à remplir avec de vrais avis.
> * **Carte Secrète (ouverte) :** `Cinq plats de la carte chinoise, à commander en salle.` (surtitres supprimés)
> * **Carte Secrète (verrouillée) :** `La cuisine du Hunan sans filtre, celle que Jing et Chen cuisinent pour leurs proches.` · `Ouvrir la carte`
> * **Footer :** `Navigation` (remplace « Sur cette page » : le site a deux pages) · `Nous trouver` · `À deux pas du Pont de Pierre, face à la Garonne.` · `Venir`
>
> **Aucun surtitre (eyebrow) :** les lignes « Surtitre » des actes ci-dessous sont archivées et ne se réintègrent pas.

---

## Acte 1 — Le Voyage (Hero)

* **Indication de scroll (discrète au départ) :** `Faites défiler pour suivre l'hirondelle`
* **Surtitre (apparition à l'atterrissage) :** `43 Quai Richelieu · Bordeaux`
* **Titre principal (`h1`) :** `L'Hirondelle`
* **Sous-titre :** `Cuisine du Hunan, entre brumes lointaines et quais de Garonne.`

---

## Acte 2 — Le Seuil (Jing & Chen / Le Hunan)

* **Asset associé :** `public/assets/piments-hunan.webp`
* **Surtitre :** `L'histoire`
* **Titre (`h2`) :** `Du Hunan à Bordeaux, le goût sans détour.`
* **Texte principal :**
  > Derrière la devanture bleue du 43 Quai Richelieu, Jing et Chen perpétuent la cuisine vive et généreuse de leur province natale : le Hunan. Ici, le piment n'est pas là pour masquer, mais pour réveiller. Frais, séché ou fermenté, il dialogue avec l'ail, le gingembre et les bouillons longuement mijotés.
  >
  > Une table de cœur, où chaque plat arrive fumant au centre, prêt à être partagé.

---

## Acte 3 — Les Plats Phares (Galerie Aquarelle)

* **Surtitre :** `La Table`
* **Titre (`h2`) :** `Les signatures de la maison`
* **Chapeau :** `Cinq plats qui racontent notre cuisine, servis en porcelaine ou en marmite brûlante.`

### 1. Yi Wan Xiang (`一碗香`)
* **Asset :** `public/assets/yi-wan-xiang.webp`
* **Tag :** `Plat signature`
* **Description :** Littéralement *« Un bol de parfum »*. Un grand classique du Hunan où les saveurs sautées au wok s'équilibrent entre chaleur franche et arômes profonds.

### 2. Marmite de poisson aux quatre piments (`水煮鱼` · *Shui Zhu Yu*)
* **Asset :** `public/assets/shui-zhu-yu.webp`
* **Tag :** `Épicé & parfumé`
* **Description :** Filets de poisson pochés dans un bouillon rouge vermillon infusé au poivre du Sichuan, ail frais et piments entiers.

### 3. Poitrine de porc aux légumes marinés (`梅菜扣肉` · *Mei Cai Kou Rou*)
* **Asset :** `public/assets/mei-cai-kou-rou.webp`
* **Tag :** `Tradition familiale`
* **Description :** Tranches de porc confites et fondantes, longuement cuites à la vapeur sur un lit de légumes moutarde séchés et parfumés.

### 4. Poulet croustillant aux piments et poivrons (`辣子鸡`)
* **Asset :** `public/assets/poulet-croustillant.webp`
* **Tag :** `Croustillant`
* **Description :** Morceaux de poulet dorés et croquants, sautés à feu vif avec poivrons frais, oignons nouveaux et éclats de piments séchés.

### 5. Bar entier en marmite au gingembre (`姜葱焖鲈鱼`)
* **Asset :** `public/assets/bar-marmite.webp`
* **Tag :** `À partager`
* **Description :** Un bar entier mijoté en marmite de terre cuite, relevé de lamelles de gingembre frais, ciboule et sauce soja délicate.

---

## Acte 4 — La « Carte Secrète » (Bascule `#1E3BC8`)

### État verrouillé (sur fond `#F4EFE6`)
* **Accroche :**
  > Il existe une autre carte. Celle que l'on ne tend pas toujours du premier coup — la cuisine du Hunan sans filtre, telle que Jing et Chen la préparent pour leurs proches.
* **Asset bouton :** `public/assets/sceau-secret.png`
* **Label du bouton :** `Appuyer sur le sceau pour ouvrir la Carte Secrète`

### État déverrouillé (sur fond nuit `#111C5C`, texte papier `#F7F7F4`)
* **Asset icône piment :** `public/assets/piment-icone.png` (répété 1 à 3 fois selon `spiceLevel`)
* **Titre (`h2`) :** `La Carte Secrète`
* **Intro :** `Cinq plats de la carte chinoise, à commander en salle.`

#### Liste des plats (données structurées)
1. **水煮鱼** — *Shui Zhu Yu (Poisson au bouillon ardent)*
   * **Piment :** 3 / 3
   * **Le mot de la cuisine :** « À commander avec un grand bol de riz blanc — et surtout, ne buvez pas d'eau. »
2. **湘辣豆腐** — *Xiang La Dou Fu (Tofu mijoté façon Hunan)*
   * **Piment :** 2 / 3
   * **Le mot de la cuisine :** « Fondant à cœur, relevé juste ce qu'il faut : le plat réconfort des soirs d'hiver. »
3. **梅菜扣肉** — *Mei Cai Kou Rou (Porc braisé aux légumes confits)*
   * **Piment :** 0 / 3
   * **Le mot de la cuisine :** « Zéro piment, 100 % patience. Le plat des grands dimanches en famille. »
4. **川香口水鸡** — *Kou Shui Ji (Poulet « eau à la bouche »)*
   * **Piment :** 2 / 3
   * **Le mot de la cuisine :** « Servi froid dans une huile pimentée aux cacahuètes torréfiées. Parfait pour ouvrir l'appétit. »
5. **酸菜肉末** — *Suan Cai Rou Mo (Marmite de porc haché aux légumes fermentés)*
   * **Piment :** 2 / 3
   * **Le mot de la cuisine :** « L'acidité des pickles maison coupe la chaleur du piment. Impossible de poser les baguettes. »

---

## Acte 5 — L'Invitation (Infos & Footer)

* **Assets associés :** `public/assets/theiere.webp` et `public/assets/plan-bordeaux.webp`
* **Surtitre :** `Nous trouver`
* **Titre (`h2`) :** `Poussez la porte du 43 Quai Richelieu`
* **Texte :** `À deux pas du Pont de Pierre, face à la Garonne. Le thé est déjà chaud.`
* **Adresse :** `43 Quai Richelieu, 33000 Bordeaux`
* **Téléphone :** `05 56 44 37 34`
* **Horaires :** `Du mardi au dimanche · 12h00 – 14h30 / 19h00 – 22h30` *(confirmés par la carte de la maison, 23/12/2026)*
* **CTA Principal :** `Réserver une table`
* **CTA Secondaire :** `Voir l'itinéraire`
* **Mention de fin :** `L'Hirondelle · Cuisine du Hunan à Bordeaux`