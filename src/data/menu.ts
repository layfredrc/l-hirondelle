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

export type SecretDish = {
  cn: string
  pinyin: string
  name: string
  spice: SpiceLevel
  word: string
  /** Description de la carte complète. */
  description?: string
  price?: string
}

export type SecretMenuContent = {
  hook: string
  open: string
  sealLabel: string
  title: string
  intro: string
  /** Mode d'emploi en salle (brief client). */
  howTo: string
  /** Encart « Le réflexe du Hunan » : comment composer sa commande. */
  reflex: { label: string; text: string }
  /** Modale « Montrer en salle » : le nom du plat en très grand, téléphone tendu vers Jing ou Chen. */
  show: { hint: string; aria: string; close: string; noSpice: string }
  wordLabel: string
  dishes: SecretDish[]
}

export const secretMenu: SecretMenuContent = {
  hook: 'La cuisine du Hunan sans filtre, celle que Jing et Chen cuisinent pour leurs proches.',
  open: 'Ouvrir la carte',
  sealLabel: 'Appuyer sur le sceau pour ouvrir la Carte Secrète',
  title: 'La Carte Secrète',
  intro: 'Cinq plats de la carte chinoise, à commander en salle.',
  howTo: 'Demandez la carte chinoise et montrez l’un de ces plats.',
  reflex: {
    label: 'Le réflexe du Hunan',
    text: 'Pour apprécier la carte chinoise, commandez un plat pimenté, un plat doux et du riz blanc à partager.',
  },
  show: { hint: 'Montrer en salle', aria: 'Montrer en salle :', close: 'Fermer', noSpice: 'Sans piment' },
  wordLabel: 'Le mot de la cuisine',
  dishes: [
    {
      cn: '水煮鱼',
      pinyin: 'Shui Zhu Yu',
      name: 'Poisson au bouillon ardent',
      spice: 3,
      word: "À commander avec un grand bol de riz blanc — et surtout, ne buvez pas d'eau.",
      description: 'Filets de poisson pochés dans un bouillon rouge vermillon infusé au poivre du Sichuan, ail frais et piments entiers.',
      price: '19,90 €',
    },
    {
      cn: '梅菜扣肉',
      pinyin: 'Mei Cai Kou Rou',
      name: 'Porc braisé aux légumes confits',
      // 0 et non 1 : cohérent avec « Zéro piment » (décision client, le copywriting indiquait 1/3)
      spice: 0,
      word: 'Zéro piment, 100 % patience. Le plat des grands dimanches en famille.',
      description: 'Tranches de porc confites et fondantes, longuement cuites à la vapeur sur un lit de légumes moutarde séchés.',
      price: '18,50 €',
    },
    {
      cn: '湘辣豆腐',
      pinyin: 'Xiang La Dou Fu',
      name: 'Tofu épicé du Hunan',
      spice: 2,
      word: "Fondant à cœur, relevé juste ce qu'il faut : le plat réconfort des soirs d'hiver.",
    },
    {
      cn: '川香口水鸡',
      pinyin: 'Kou Shui Ji',
      name: 'Poulet « eau à la bouche »',
      spice: 2,
      word: "Servi froid dans une huile pimentée aux cacahuètes torréfiées. Parfait pour ouvrir l'appétit.",
    },
    {
      cn: '酸菜肉末',
      pinyin: 'Suan Cai Rou Mo',
      name: 'Marmite de porc haché aux légumes fermentés',
      spice: 2,
      word: "L'acidité des pickles maison coupe la chaleur du piment. Impossible de poser les baguettes.",
      price: '14,90 €',
    },
  ],
}

const secret = (pinyin: string) => secretMenu.dishes.find((d) => d.pinyin === pinyin)!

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
        { name: secret('Kou Shui Ji').name, cn: secret('Kou Shui Ji').cn, note: 'Servi froid, huile pimentée aux cacahuètes torréfiées.', spice: 2 },
        { name: 'Vermicelles de patate douce épicés au vinaigre chinois', cn: '酸辣红薯粉', price: '11,50 €' },
        // TODO(client) : autres entrées de la carte française (nems, raviolis, potage…)
      ],
    },
    {
      id: 'plats',
      label: 'Plats',
      items: [
        ...dishes.dishes.map((d) => ({ name: d.name, cn: d.cn, note: d.description, price: d.price })),
        ...['Shui Zhu Yu', 'Mei Cai Kou Rou', 'Suan Cai Rou Mo'].map((p) => {
          const d = secret(p)
          return { name: d.name, cn: d.cn, note: d.description ?? d.word, spice: d.spice, price: d.price }
        }),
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
        { name: secret('Xiang La Dou Fu').name, cn: secret('Xiang La Dou Fu').cn, spice: 2 },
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
