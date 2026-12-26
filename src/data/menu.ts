// La carte : plats, prix, Carte Secrète. Lue par le site ET par le serveur (api/order.ts, qui y reprend les prix) : aucun import, rien de propre au navigateur.

/** 0 = aucune icône (plat sans piment). */
export type SpiceLevel = 0 | 1 | 2 | 3

export type Dish = {
  name: string
  cn: string
  pinyin?: string
  description: string
  /** Prix indicatif ; absent = rien d'affiché. */
  price?: string
  spice: SpiceLevel
  /** Micro-badges utiles (« À partager », « Option végé »…). */
  tags: string[]
}

export type DishesContent = {
  title: string
  lede: string
  cta: string
  dishes: Dish[]
  /** Bandeau « Formules & Sur place » sous les trois plats. */
  onSite: { label: string; points: string[] }
}

// Trois plats accessibles pour une première visite ; les plats d'initiés vivent dans la Carte Secrète.
export const dishes: DishesContent = {
  title: 'Les signatures de la maison',
  lede: 'Trois plats pour une première visite, servis en porcelaine ou en marmite brûlante.',
  cta: 'Voir toute la carte',
  onSite: {
    label: 'Formules & Sur place',
    points: ['Menu dès 20,90 €', 'Piment dosé à la demande, du doux au très relevé', 'Terrasse sur le Quai Richelieu'],
  },
  // TODO(client) : niveaux de piment et badges à valider avec Jing & Chen
  dishes: [
    {
      name: 'Yi Wan Xiang',
      cn: '一碗香',
      description:
        "Littéralement « Un bol de parfum ». Un grand classique du Hunan où les saveurs sautées au wok s'équilibrent entre chaleur franche et arômes profonds.",
      spice: 2,
      tags: ['Option végé'],
    },
    {
      name: 'Poulet croustillant aux piments et poivrons',
      cn: '辣子鸡',
      description:
        'Morceaux de poulet dorés et croquants, sautés à feu vif avec poivrons frais, oignons nouveaux et éclats de piments séchés.',
      price: '15,50 €',
      spice: 2,
      tags: ['À partager'],
    },
    {
      name: 'Bar entier en marmite au gingembre',
      cn: '姜葱焖鲈鱼',
      description:
        'Un bar entier mijoté en marmite de terre cuite, relevé de lamelles de gingembre frais, ciboule et sauce soja délicate.',
      spice: 0,
      tags: ['Sans piment', 'À partager'],
    },
  ],
}

export type SecretDish = { cn: string; pinyin: string; name: string; /** Confirmé par la maison ; absent = rien d'affiché. */ spice?: SpiceLevel }

export type SecretMenuContent = {
  title: string
  hook: string
  open: string
  /** Mode d'emploi en salle, une fois la carte lue. */
  howTo: string
  prices: string
  /** Le réflexe du Hunan (page « À propos ») : comment composer sa commande. */
  reflex: { label: string; text: string }
  /** Modale « Montrer en salle » : le nom du plat en très grand, téléphone tendu vers Jing ou Chen. */
  show: { aria: string; close: string; noSpice: string }
  dishes: SecretDish[]
}

/**
 * Les onze plats qui ne figurent que sur la carte chinoise de la patronne (23/12/2026, docs/carte-concordance.md), et rien d'autre.
 * TODO(client) : noms français (traductions proposées), piment et prix à valider avec Jing & Chen.
 */
export const secretMenu: SecretMenuContent = {
  title: 'La Carte Secrète',
  hook: 'Onze plats de la carte chinoise, absents de la carte française.',
  open: 'Lire la carte',
  howTo: 'Demandez la carte chinoise. Touchez un plat ici : son nom s’affiche en grand, à montrer en salle.',
  prices: 'Les prix sont sur la carte, en salle.',
  reflex: {
    label: 'Le réflexe du Hunan',
    text: 'Pour apprécier la carte chinoise, commandez un plat pimenté, un plat doux et du riz blanc à partager.',
  },
  show: { aria: 'Montrer en salle :', close: 'Fermer', noSpice: 'Sans piment' },
  dishes: [
    { cn: '麻辣牛肚', pinyin: 'Ma La Niu Du', name: 'Tripes de bœuf au poivre du Sichuan, servies froides' },
    // 0 : décision client
    { cn: '梅菜扣肉', pinyin: 'Mei Cai Kou Rou', name: 'Porc braisé aux légumes confits', spice: 0 },
    { cn: '湘西土匪牛肉', pinyin: 'Xiang Xi Tu Fei Niu Rou', name: 'Bœuf « des brigands » du Xiangxi' },
    { cn: '农家口味鸡', pinyin: 'Nong Jia Kou Wei Ji', name: 'Poulet sauté à la paysanne du Hunan' },
    { cn: '酸汤肥牛', pinyin: 'Suan Tang Fei Niu', name: 'Fines tranches de bœuf en bouillon acidulé et pimenté' },
    { cn: '香辣脆肚', pinyin: 'Xiang La Cui Du', name: 'Tripes croquantes sautées aux piments' },
    { cn: '农家一口香', pinyin: 'Nong Jia Yi Kou Xiang', name: 'Sauté paysan « Yi Kou Xiang »' },
    { cn: '干笋炒肉', pinyin: 'Gan Sun Chao Rou', name: 'Porc sauté aux pousses de bambou séchées' },
    { cn: '酸辣土豆丝', pinyin: 'Suan La Tu Dou Si', name: 'Pommes de terre en julienne, vinaigre et piment' },
    { cn: '口味豆腐王', pinyin: 'Kou Wei Dou Fu Wang', name: 'Tofu braisé façon Hunan' },
    { cn: '香菇豆腐煲', pinyin: 'Xiang Gu Dou Fu Bao', name: 'Marmite de tofu aux champignons parfumés' },
  ],
}

export type MenuItem = { /** Sous-titre dans la section (vins, boissons) : les lignes d'un même groupe se suivent. */ group?: string; name: string; cn?: string; note?: string; spice?: SpiceLevel; price?: string; /** Formule : choix par étape. */ courses?: { label: string; choices: string[] }[] }
export type MenuSection = { id: string; label: string; items: MenuItem[]; /** Servie en salle seulement : absente de la commande à emporter. */ dineIn?: boolean; /** Mention sous la section. */ mention?: string }

const inGroup = (group: string, items: MenuItem[]): MenuItem[] => items.map((item) => ({ ...item, group }))
const ALCOHOL = 'L’abus d’alcool est dangereux pour la santé, à consommer avec modération.'
const MENU_RICE = 'Plat accompagné de riz parfumé ou cantonais.'

/**
 * Carte complète (page /carte/). Un plat sans `price` affiche `priceTbc`, une section vide est masquée.
 * Noms et prix : cartes française et chinoise envoyées par la patronne le 23/12/2026, carte papier photographiée en salle le 26/12/2026
 * (orthographe corrigée). Les six plats dont le prix diffère entre les deux cartes attendent sa réponse (docs/carte-concordance.md).
 */
export const menu: { title: string; lede: string; priceTbc: string; sections: MenuSection[] } = {
  title: 'La Carte',
  lede: dishes.onSite.points[1],
  // TODO(client) : prix du Yi Wan Xiang, du bar en marmite, du tofu et du poulet « eau à la bouche » (à confirmer)
  priceTbc: 'Prix à venir',
  sections: [
    {
      id: 'menus',
      label: 'Menus',
      // TODO(client) : menus servis midi et soir ?
      items: [
        {
          name: 'Menu',
          price: '20,90 €',
          note: MENU_RICE,
          courses: [
            { label: 'Entrée au choix', choices: ['Nems au poulet', 'Potage à la pékinoise', 'Salade de poulet à la sauce sésame'] },
            { label: 'Plat au choix', choices: ['Porc à la pékinoise', 'Poulet croustillant à la sauce gingembre', 'Bœuf sur plaque chauffante', 'Canard au curry rouge (+ 2 €)'] },
            { label: 'Dessert au choix', choices: ['Lychees au sirop', 'Coupe de glace (deux parfums)', 'Mystère', 'Nougat chinois'] },
          ],
        },
        {
          name: 'Menu',
          price: '25,90 €',
          note: MENU_RICE,
          courses: [
            { label: 'Entrée au choix', choices: ['Nems au poulet', 'Raviolis farcis au porc ou aux crevettes', 'Salade de bœuf « Fuqi »', 'Crevettes croustillantes au sel et au poivre'] },
            {
              label: 'Plat au choix',
              choices: ['Porc Yuxiang', 'Poulet croustillant aux poivrons (poivre du Sichuan)', 'Crevettes croustillantes aux poivrons (poivre du Sichuan)', 'Bœuf sauté à la sauce d’huître, au piment sauvage', 'Canard à la pékinoise (+ 2 €)', 'Bar vapeur, sauce gingembre (+ 4 €)'],
            },
            { label: 'Dessert au choix', choices: ['Perle coco', 'Ananas frais', 'Citron ou coco givré', 'Chocolat ou café liégeois'] },
          ],
        },
      ],
    },
    {
      id: 'entrees',
      label: 'Entrées',
      items: [
        { name: 'Potage à la pékinoise', price: '7,50 €' },
        { name: 'Nems au poulet', price: '8,00 €' },
        { name: 'Raviolis farcis au porc', price: '8,00 €' },
        { name: 'Raviolis farcis aux crevettes', price: '8,50 €' },
        { name: 'Crevettes croustillantes au sel et au poivre', price: '9,50 €' },
        { name: 'Poulet « eau à la bouche »', cn: '川香口水鸡', note: 'Servi froid, huile pimentée aux cacahuètes torréfiées.', spice: 2 },
        { name: 'Vermicelles de patate douce épicés au vinaigre chinois', cn: '酸辣红薯粉', price: '11,50 €' },
        // TODO(client) : prix de la salade de poulet sésame et de la salade de bœuf « Fuqi »
      ],
    },
    {
      id: 'plats',
      label: 'Plats',
      items: [
        ...dishes.dishes.map((d) => ({ name: d.name, cn: d.cn, note: d.description, price: d.price })),
        { name: 'Poisson au bouillon ardent', cn: '水煮鱼', note: 'Filets de poisson pochés dans un bouillon rouge vermillon infusé au poivre du Sichuan, ail frais et piments entiers.', spice: 3, price: '19,90 €' },
        { name: 'Porc braisé aux légumes confits', cn: '梅菜扣肉', note: 'Tranches de porc confites et fondantes, longuement cuites à la vapeur sur un lit de légumes moutarde séchés.', spice: 0, price: '18,50 €' },
        { name: 'Haché de porc sauté aux pousses de moutarde et piment', cn: '酸菜肉末', spice: 2, price: '14,90 €' },
        { name: 'Poulet croustillant à la sauce gingembre', price: '14,50 €' },
        { name: 'Poulet Gong Bao', cn: '宫保鸡丁', price: '15,90 €' },
        { name: 'Gésier pimenté', cn: '酸辣鸡杂', price: '14,50 €' },
        { name: 'Canard au curry rouge', note: 'Canard, nouilles, lait de coco, curry rouge.', price: '16,90 €' },
        { name: 'Canard à la pékinoise', note: 'Canard laqué servi avec émincé de poireaux, concombre, fines crêpes de blé et sauce canard.', price: '15,90 €' },
        { name: 'Porc à la pékinoise', cn: '京酱肉丝', note: 'Porc au caramel servi avec émincé de poireaux et fines crêpes de blé.', price: '14,90 €' },
        { name: 'Porc Yuxiang', note: 'Porc sauté à l’ail, gingembre, piment et vinaigre caramélisé.', price: '15,00 €' },
        { name: 'Porc sauté aux piments verts', cn: '农家小炒肉', price: '14,90 €' },
        { name: 'Mapo Tofu', cn: '麻婆豆腐', note: 'Tofu mijoté avec haché de porc, pimenté.', price: '14,50 €' },
        { name: 'Bœuf sauté à la sauce d’huître, au piment sauvage', cn: '野山椒牛肉', price: '16,90 €' },
        { name: 'Salade gourmande (Bo-Bun)', note: 'Bœuf à la citronnelle, nems au poulet, lait de coco, vermicelles de patate douce et salade de soja.', price: '16,50 €' },
        { name: 'Crevettes croustillantes aux poivrons (poivre du Sichuan)', price: '14,50 €' },
        { name: 'Calmar sur plaque chauffante', cn: '铁板鱿鱼', price: '18,00 €' },
        { name: 'Bar entier vapeur, sauce gingembre', cn: '清蒸鱼', price: '25,90 €' },
        { name: 'Bar entier vapeur, sauce piment fermenté', cn: '剁椒鱼', price: '26,90 €' },
      ],
    },
    {
      id: 'riz',
      label: 'Riz & Accompagnements',
      items: [
        { name: 'Riz blanc', cn: '米饭', note: 'Le compagnon des plats pimentés.', price: '2,20 €' },
        { name: 'Riz cantonais', cn: '炒饭', price: '6,50 €' },
        { name: 'Nouilles à la façon de Wuhan', cn: '热干面', note: 'Sauce sésame, pimentées.', price: '9,50 €' },
        { name: 'Nouilles sautées aux légumes', price: '11,50 €' },
        { name: 'Nouilles sautées au poulet', price: '14,00 €' },
        { name: 'Nouilles sautées au bœuf', price: '15,00 €' },
        { name: 'Chou croquant sauté aux épices', cn: '手撕包菜', price: '12,50 €' },
        { name: 'Chou sauté, vermicelles de patate douce, sur plaque chauffante', cn: '铁板粉丝包菜', price: '13,50 €' },
        { name: 'Chou pak choï sauté à l’ail', cn: '清炒上海青', price: '12,00 €' },
        { name: 'Haricots plats sautés aux épices', cn: '干煸四季豆', price: '13,50 €' },
      ],
    },
    {
      id: 'vege',
      label: 'Options Végé',
      items: [
        // TODO(client) : version végétarienne du tofu à confirmer, autres options végé
        { name: 'Tofu épicé du Hunan', cn: '湘辣豆腐', spice: 2 },
      ],
    },
    // servis en salle : glaces et alcools ne partent pas à emporter. TODO(client) : à confirmer
    { id: 'desserts', label: 'Desserts', dineIn: true, items: [
        { name: 'Lychees au sirop', price: '5,00 €' },
        { name: 'Beignet de banane', price: '6,00 €' },
        { name: 'Beignet de banane flambé', note: 'À l’alcool de riz ou au rhum.', price: '8,00 €' },
        { name: 'Nougat chinois', price: '6,00 €' },
        { name: 'Perle coco', price: '6,00 €' },
        { name: 'Coupe de glace', note: 'Deux parfums au choix : vanille, chocolat, café, caramel, fraise.', price: '6,00 €' },
        { name: 'Mystère', price: '6,50 €' },
        { name: 'Citron givré', price: '6,50 €' },
        { name: 'Orange givrée', price: '6,50 €' },
        { name: 'Coco givrée', price: '7,00 €' },
        { name: 'Chocolat liégeois', note: 'Glace au chocolat, sauce chocolat et chantilly.', price: '7,50 €' },
        { name: 'Café liégeois', note: 'Glace au café, sauce café et chantilly.', price: '7,50 €' },
        { name: 'Dame blanche', note: 'Glace à la vanille, sauce chocolat et chantilly.', price: '7,50 €' },
        { name: 'Banana split', note: 'Banane, glaces vanille, chocolat et fraise, sauce chocolat et chantilly.', price: '8,00 €' },
      ] },
    { id: 'boissons', label: 'Boissons', dineIn: true, mention: ALCOHOL, items: [
        ...inGroup('Apéritifs', [
          { name: 'Cocktail maison (8 cl)', price: '4,50 €' },
          { name: 'Cocktail « L’Hirondelle » sans alcool (25 cl)', price: '4,00 €' },
          { name: 'Martini rouge, rosé ou blanc (8 cl)', price: '4,50 €' },
          { name: 'Porto Sandeman rouge ou blanc (8 cl)', price: '4,50 €' },
          { name: 'Lillet blanc ou rouge (8 cl)', price: '4,50 €' },
          { name: 'Ricard ou Pastis 51 (2,5 cl)', price: '4,50 €' },
          { name: 'Kir cassis, mûre ou pêche (8 cl)', price: '4,50 €' },
          { name: 'Whiskey (5 cl)', price: '7,50 €' },
          { name: 'Gin tonic', price: '7,00 €' },
        ]),
        ...inGroup('Bières', [
          { name: 'Snow, bière chinoise 5° (33 cl)', price: '4,50 €' },
          { name: 'Tsingtao, bière chinoise 4,7° (33 cl)', price: '4,50 €' },
          { name: 'Singha, bière thaïe 5° (33 cl)', price: '5,50 €' },
          { name: 'Wheat Ale citron et verveine bio, bière française 4,5° (33 cl)', price: '6,00 €' },
          { name: 'India Pale Ale bio, bière française 6° (33 cl)', price: '6,50 €' },
        ]),
        ...inGroup('Sans alcool', [
          { name: 'Abatilles plate ou gazeuse (50 cl)', price: '3,80 €' },
          { name: 'Abatilles plate ou gazeuse (1 l)', price: '6,50 €' },
          { name: 'Jus d’orange, de pomme ou d’ananas (25 cl)', price: '3,80 €' },
          { name: 'Lait de soja (33 cl)', cn: '豆奶', price: '3,80 €' },
          { name: 'Lait de coco (33 cl)', cn: '椰奶', price: '3,80 €' },
          { name: 'Thé aux herbes (33 cl)', cn: '加多宝', price: '3,80 €' },
          { name: 'Schweppes', price: '3,80 €' },
          { name: 'Coca ou Coca Zero (33 cl)', price: '3,80 €' },
          { name: 'Orangina (25 cl)', price: '3,80 €' },
        ]),
        ...inGroup('Boissons chaudes', [
          { name: 'Café', price: '2,50 €' },
          { name: 'Café allongé', price: '3,00 €' },
          { name: 'Thé jasmin, vert ou à la menthe', price: '4,00 €' },
          { name: 'Irish coffee', price: '7,00 €' },
        ]),
        ...inGroup('Digestifs', [
          { name: 'Alcool de riz (Mei Kei Lu)', price: '3,50 €' },
          { name: 'Get 27 (5 cl)', price: '6,00 €' },
          { name: 'Cognac ou armagnac (8 cl)', price: '7,00 €' },
          { name: 'Rhum (5 cl)', price: '8,00 €' },
        ]),
      ] },
    // sans les trois vins rayés au stylo sur la carte papier (Bad Boy 2007, Chinon Silènes 2020, Chiroubles 2019)
    { id: 'vins', label: 'Vins', dineIn: true, mention: ALCOHOL, items: [
        ...inGroup('Champagnes', [
          { name: 'Piper-Heidsieck, Essentiel Extra-Brut', note: 'Reims.', price: '68,50 €' },
          { name: 'Rare Champagne 2008', note: 'Reims.', price: '308,50 €' },
          { name: 'Domaine Vincey, Oger 2017', note: 'Oger.', price: '76,50 €' },
        ]),
        ...inGroup('Rosés', [
          { name: 'Le Cartel, Terret et Clairette sur calcaire, Vieilles Vignes 2021', note: 'Vin de France, Gruissan. Corsé en bouche mais sans lourdeur, très floral.', price: '25,50 €' },
          { name: 'Domaine de La Brillane, Espérance 2021', note: 'Fruité avec une belle tension, un vin de caractère avec un côté friand.', price: '28,50 €' },
          { name: 'TPMG', note: 'Côtes de Provence.', price: '28,00 €' },
        ]),
        ...inGroup('Blancs', [
          { name: 'Château Bellevue 2023', note: 'Bordeaux. Équilibré, citron vert et amande.', price: '19,00 €' },
          { name: 'Château Tour Léognan 2022', note: 'Pessac-Léognan. Fruité, pêche blanche, agrumes, avec une belle longueur.', price: '34,50 €' },
          { name: 'Chambert Roussanne 2023, bio', note: 'Frais et élégant, arômes floraux et de fruits à noyau, belle minéralité en finale.', price: '29,50 €' },
          { name: 'Domaine Patrick Piuze, Terroir de Chablis 2023', note: 'Chablis. Minéral, subtil, acidité modérée.', price: '42,50 €' },
        ]),
        ...inGroup('Rouges, Bordeaux', [
          { name: 'Château Beau Secret 2020', note: 'Haut-Médoc. Gourmand, fruité et boisé.', price: '25,50 €' },
          { name: 'Château Gaston Rena 2015', note: 'Haut-Médoc. Souple avec de la rondeur, arômes de fruits mûrs.', price: '28,00 €' },
          { name: 'Château Bellevue 2020', note: 'Bordeaux Supérieur. Fruité et épicé.', price: '20,00 €' },
          { name: 'Château Valentin 2018', note: 'Blaye Côtes de Bordeaux. Soyeux et souple, arômes de fruits noirs.', price: '20,00 €' },
          { name: 'Château Pouyanne 2022', note: 'Graves. Arômes de fruits noirs, équilibré.', price: '26,00 €' },
          { name: 'Château Coquillas 2022', note: 'Pessac-Léognan. Fruits rouges et épices, tannins à la fois puissants et élégants.', price: '34,00 €' },
          { name: 'Château Tour Léognan 2019', note: 'Pessac-Léognan. Dense, fruits des bois, riche et rond en bouche, tannins mûrs.', price: '34,00 €' },
          { name: 'Château La Mission Haut-Brion 2016', note: 'Pessac-Léognan. Nez charnel, sensuel, aérien, arômes sucrés et salés.', price: '598,00 €' },
          { name: 'Comte de Dauzac 2019', note: 'Margaux. Croquant, sur le fruit, et rond.', price: '45,50 €' },
          { name: 'Château Tayac, Cuvée Nicolas 2016', note: 'Margaux. Complexe, sur les fruits noirs.', price: '38,50 €' },
          { name: 'Domaine de Compostelle 2015', note: 'Pomerol. Puissant, notes truffées, boisées et de fruits rouges.', price: '42,00 €' },
          { name: 'Château Laniote 2014', note: 'Saint-Émilion Grand Cru Classé. Notes d’épices et de fruits noirs, tannins veloutés et soyeux.', price: '58,50 €' },
          { name: 'Pavillon de Taillefer 2019', note: 'Saint-Émilion Grand Cru. Gourmand, d’une très belle finesse, jolis tannins soyeux.', price: '49,50 €' },
          { name: '3 de Valandraud 2014', note: 'Saint-Émilion Grand Cru. Gourmand, riche, fruité et boisé, belle longueur.', price: '49,00 €' },
        ]),
        ...inGroup('Rouges, autres régions', [
          { name: 'Le Braque, Petite Sirah 2021', note: 'Languedoc. Mûre sauvage, épicé, poivre et longue fraîcheur.', price: '24,00 €' },
          { name: 'Domaine Le Clos du Caillou, Bouquet des Garrigues 2021', note: 'Côtes-du-Rhône. Sur le fruit, très fin.', price: '32,50 €' },
          { name: 'Rotem & Mounir Saouma, Inopia 2019', note: 'Côtes-du-Rhône. Fruité, épicé et puissant.', price: '46,00 €' },
          { name: 'Château de Chambert, Le Causse, Malbec 2017, bio', note: 'Cahors. Vif et soyeux, fruits rouges et réglisse, belle structure équilibrée.', price: '38,00 €' },
          { name: 'Domaine Georges Noëllat, Hautes-Côtes-de-Nuits 2018', note: 'Bourgogne. Rond et fruité, léger.', price: '66,00 €' },
        ]),
        ...inGroup('Rouges, Italie et Espagne', [
          { name: 'Domaine Luciano Sandrone, Dolcetto d’Alba 2021', note: 'Piémont. Frais et délicat, tannins soyeux.', price: '29,50 €' },
          { name: 'Le Macchiole, Bolgheri Rosso 2018', note: 'Toscane. Belle densité, jolis arômes de fruits mûrs.', price: '40,00 €' },
          { name: 'Clos Mogador, Com Tu 2019', note: 'Montsant. Puissant et dense, notes de fruits noirs.', price: '69,50 €' },
        ]),
      ] },
  ],
}
