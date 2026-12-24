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

export type MenuItem = { name: string; cn?: string; note?: string; spice?: SpiceLevel; price?: string; /** Formule : choix par étape. */ courses?: { label: string; choices: string[] }[] }
export type MenuSection = { id: string; label: string; items: MenuItem[] }

const MENU_RICE = 'Plat accompagné de riz parfumé ou cantonais.'

/**
 * Carte complète (page /carte/). Un plat sans `price` affiche `priceTbc`, une section vide est masquée.
 * Noms et prix : cartes française et chinoise envoyées par la patronne le 23/12/2026 (orthographe corrigée). Seuls y figurent
 * les plats au même prix sur les deux cartes, plus ceux que le site avait déjà ; les autres attendent ses réponses.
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
        { name: 'Poulet « eau à la bouche »', cn: '川香口水鸡', note: 'Servi froid, huile pimentée aux cacahuètes torréfiées.', spice: 2 },
        { name: 'Vermicelles de patate douce épicés au vinaigre chinois', cn: '酸辣红薯粉', price: '11,50 €' },
        // TODO(client) : autres entrées de la carte française (nems, raviolis, potage…)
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
        { name: 'Poulet Gong Bao', cn: '宫保鸡丁', price: '15,90 €' },
        { name: 'Gésier pimenté', cn: '酸辣鸡杂', price: '14,50 €' },
        { name: 'Porc à la pékinoise', cn: '京酱肉丝', note: 'Porc au caramel servi avec émincé de poireaux et fines crêpes de blé.', price: '14,90 €' },
        { name: 'Porc sauté aux piments verts', cn: '农家小炒肉', price: '14,90 €' },
        { name: 'Mapo Tofu', cn: '麻婆豆腐', note: 'Tofu mijoté avec haché de porc, pimenté.', price: '14,50 €' },
        { name: 'Bœuf sauté à la sauce d’huître, au piment sauvage', cn: '野山椒牛肉', price: '16,90 €' },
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
    {
      id: 'desserts',
      label: 'Desserts & Thés',
      // TODO(client) : desserts et sélection de thés — section masquée tant qu'elle est vide
      items: [],
    },
  ],
}
