// Textes issus de docs/copywriting_complet_l_hirondelle.md — ne rien inventer ici.

export type HeroContent = {
  scrollHint: string
  scrollHintShort: string
  title: string
  /** Grand titre du hero : la promesse (le nom est déjà dans la nav et sur l'enseigne peinte) */
  headline: string
  subtitle: string
  /** Repère rassurant affiché dès le pixel 0 (brief client). */
  facts: string[]
}

export const hero: HeroContent = {
  scrollHint: "Faites défiler pour suivre l'hirondelle",
  scrollHintShort: "Suivez l'hirondelle", // petits écrans : la capsule tient sur une ligne
  title: "L'Hirondelle",
  headline: 'Cuisine du Hunan',
  subtitle: 'Face à la Garonne, piment compris.',
  facts: ['43 Quai Richelieu', 'Menu dès 20,90 €', 'Options végé'],
}

/** Placeholder unique tant que Jing & Chen n'ont pas donné leurs tarifs. */
export const PRICE_TBC = '[Prix à confirmer]'

export type Phone = { display: string; tel: string }

export const contact: { phone: Phone | null; mapsHref: string } = {
  // TODO(client) : numéro de réservation, ex. { display: '05 56 .. .. ..', tel: '+33556......' } — active tous les liens tel:
  phone: null,
  mapsHref: "https://www.google.com/maps/search/?api=1&query=L'Hirondelle%2C+43+Quai+Richelieu%2C+33000+Bordeaux",
}

export type StoryContent = {
  title: string
  /** Trois phrases : le récit de Jing & Chen (brief client). */
  text: string
  image: { src: string; width: number; height: number; alt: string }
  /** Photo de Jing & Chen : le cadre s'affiche dès que ce champ est rempli. */
  photo?: { src: string; width: number; height: number; alt: string }
}

export const story: StoryContent = {
  title: 'Du Hunan à Bordeaux, le goût sans détour.',
  text: "Jing et Chen sont diplômés en chimie, avec une carrière toute tracée devant eux. Contre l'avis de leurs familles, ils ont tout lâché pour ouvrir leur table face à la Garonne. Ici, ils transmettent la vraie cuisine du Hunan, où le piment est là pour réveiller, jamais pour masquer.",
  // alt descriptif (accessibilité), pas un texte marketing
  image: {
    src: '/assets/piments-hunan.webp',
    width: 1307,
    height: 839,
    alt: "Aquarelle : piments rouges frais et hachés, pâte de piment dans un bol de porcelaine bleue, tête d'ail",
  },
  // TODO(client) : photo de Jing & Chen, ex. { src: '/assets/jing-chen.webp', width: 1200, height: 1500, alt: 'Jing et Chen devant la devanture bleue' }
}

export type NavContent = {
  menuLabel: string
  accessLabel: string
  accessHref: string
  reserveLabel: string
  reserveHref: string
}

export const nav: NavContent = {
  menuLabel: 'La Carte',
  accessLabel: 'Accès',
  accessHref: '#acces',
  reserveLabel: 'Réserver',
  // sans numéro, « Réserver » mène aux infos pratiques ; avec, il appelle directement
  reserveHref: contact.phone ? `tel:${contact.phone.tel}` : '#reserver',
}

export type Illustration = { src: string; width: number; height: number; alt: string }

/** 0 = aucune icône (plat sans piment). */
export type SpiceLevel = 0 | 1 | 2 | 3

export type Dish = {
  name: string
  cn: string
  pinyin?: string
  description: string
  /** Prix indicatif ; absent = PRICE_TBC. */
  price?: string
  image: Illustration
}

export type DishesContent = { title: string; lede: string; cta: string; dishes: Dish[] }

// Trois plats accessibles pour une première visite ; les plats d'initiés vivent dans la Carte Secrète.
export const dishes: DishesContent = {
  title: 'Les signatures de la maison',
  lede: 'Trois plats pour une première visite, servis en porcelaine ou en marmite brûlante.',
  cta: 'Voir toute la carte',
  dishes: [
    {
      name: 'Yi Wan Xiang',
      cn: '一碗香',
      description:
        "Littéralement « Un bol de parfum ». Un grand classique du Hunan où les saveurs sautées au wok s'équilibrent entre chaleur franche et arômes profonds.",
      image: { src: '/assets/yi-wan-xiang.webp', width: 1097, height: 1400, alt: 'Aquarelle du Yi Wan Xiang' },
    },
    {
      name: 'Poulet croustillant aux piments et poivrons',
      cn: '辣子鸡',
      description:
        'Morceaux de poulet dorés et croquants, sautés à feu vif avec poivrons frais, oignons nouveaux et éclats de piments séchés.',
      image: { src: '/assets/poulet-croustillant.webp', width: 995, height: 1200, alt: 'Aquarelle du poulet croustillant aux piments et poivrons' },
    },
    {
      name: 'Bar entier en marmite au gingembre',
      cn: '姜葱焖鲈鱼',
      description:
        'Un bar entier mijoté en marmite de terre cuite, relevé de lamelles de gingembre frais, ciboule et sauce soja délicate.',
      image: { src: '/assets/bar-marmite.webp', width: 1200, height: 1176, alt: 'Aquarelle du bar entier en marmite au gingembre' },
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
  image?: Illustration
}

export type SecretMenuContent = {
  hook: string
  sealLabel: string
  eyebrow: string
  title: string
  intro: string
  /** Mode d'emploi en salle (brief client). */
  howTo: string
  wordLabel: string
  dishes: SecretDish[]
}

export const secretMenu: SecretMenuContent = {
  hook: "Il existe une autre carte. Celle que l'on ne tend pas toujours du premier coup — la cuisine du Hunan sans filtre, telle que Jing et Chen la préparent pour leurs proches.",
  sealLabel: 'Appuyer sur le sceau pour ouvrir la Carte Secrète',
  eyebrow: '秘 · Pour les initiés',
  title: 'La Carte Secrète',
  intro: 'Les recettes authentiques, sans compromis sur les épices.',
  howTo: 'Demandez la carte chinoise et montrez l’un de ces plats.',
  wordLabel: 'Le mot de la cuisine',
  dishes: [
    {
      cn: '水煮鱼',
      pinyin: 'Shui Zhu Yu',
      name: 'Poisson au bouillon ardent',
      spice: 3,
      word: "À commander avec un grand bol de riz blanc — et surtout, ne buvez pas d'eau.",
      description: 'Filets de poisson pochés dans un bouillon rouge vermillon infusé au poivre du Sichuan, ail frais et piments entiers.',
      image: { src: '/assets/shui-zhu-yu.webp', width: 970, height: 1200, alt: 'Aquarelle du poisson au bouillon ardent' },
    },
    {
      cn: '梅菜扣肉',
      pinyin: 'Mei Cai Kou Rou',
      name: 'Porc braisé aux légumes confits',
      // 0 et non 1 : cohérent avec « Zéro piment » (décision client, le copywriting indiquait 1/3)
      spice: 0,
      word: 'Zéro piment, 100 % patience. Le plat des grands dimanches en famille.',
      description: 'Tranches de porc confites et fondantes, longuement cuites à la vapeur sur un lit de légumes moutarde séchés.',
      image: { src: '/assets/mei-cai-kou-rou.webp', width: 945, height: 1200, alt: 'Aquarelle du porc braisé aux légumes confits' },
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
    },
  ],
}

const secret = (pinyin: string) => secretMenu.dishes.find((d) => d.pinyin === pinyin)!

export type MenuItem = { name: string; cn?: string; note?: string; spice?: SpiceLevel; price?: string }
export type MenuSection = { id: string; label: string; items: MenuItem[] }

/** Carte complète (modale). Les entrées entre crochets sont à compléter avec Jing & Chen. */
export const fullMenu: { title: string; eyebrow: string; closeLabel: string; sections: MenuSection[] } = {
  eyebrow: "L'Hirondelle",
  title: 'La Carte',
  closeLabel: 'Fermer la carte',
  sections: [
    {
      id: 'menus',
      label: 'Menus · dès 20,90 €',
      // TODO(client) : formules exactes (midi / soir, composition)
      items: [{ name: 'Menu', note: '[Composition à confirmer]', price: 'dès 20,90 €' }],
    },
    {
      id: 'entrees',
      label: 'Entrées',
      items: [
        { name: secret('Kou Shui Ji').name, cn: secret('Kou Shui Ji').cn, note: 'Servi froid, huile pimentée aux cacahuètes torréfiées.', spice: 2 },
        { name: '[Autres entrées à confirmer]', price: '' },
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
      ],
    },
    {
      id: 'vege',
      label: 'Options végétariennes',
      items: [
        { name: secret('Xiang La Dou Fu').name, cn: secret('Xiang La Dou Fu').cn, note: '[Version végétarienne à confirmer]', spice: 2 },
        { name: '[Autres options végétariennes à confirmer]', price: '' },
      ],
    },
  ],
}

export type InvitationContent = {
  eyebrow: string
  title: string
  text: string
  /** Libellés repris des intitulés de champs du copywriting (« Adresse », « Horaires »). */
  addressLabel: string
  address: { street: string; city: string }
  hoursLabel: string
  // TODO(client) : horaires « à confirmer avec Jing & Chen »
  hours: { days: string; slots: string[] }[]
  phoneLabel: string
  phoneMissing: string
  primaryCta: { label: string; href: string }
  secondaryCta: { label: string; href: string }
  mapLabel: string
  closing: string
  teapot: Illustration
  map: Illustration
}

export const invitation: InvitationContent = {
  eyebrow: 'Nous trouver',
  title: 'Poussez la porte du 43 Quai Richelieu',
  text: 'À deux pas du Pont de Pierre, face à la Garonne. Le thé est déjà chaud.',
  addressLabel: 'Adresse',
  address: { street: '43 Quai Richelieu', city: '33000 Bordeaux' },
  hoursLabel: 'Horaires',
  hours: [
    { days: 'Mardi – Dimanche', slots: ['12h00 – 14h30', '19h00 – 22h30'] },
    { days: 'Lundi', slots: ['Fermé'] },
  ],
  phoneLabel: 'Réservation',
  phoneMissing: '[Téléphone à confirmer]',
  primaryCta: { label: 'Réserver une table', href: nav.reserveHref },
  secondaryCta: {
    label: "Voir l'itinéraire",
    href: 'https://www.google.com/maps/dir/?api=1&destination=43+Quai+Richelieu%2C+33000+Bordeaux',
  },
  mapLabel: 'Ouvrir dans Google Maps',
  closing: "L'Hirondelle · Cuisine du Hunan à Bordeaux",
  // alt descriptifs (accessibilité), pas du texte marketing
  teapot: {
    src: '/assets/theiere.webp',
    width: 1000,
    height: 990,
    alt: 'Aquarelle : théière en terre cuite et deux tasses de thé fumantes en porcelaine bleue',
  },
  map: {
    src: '/assets/plan-bordeaux.webp',
    width: 1800,
    height: 1163,
    alt: 'Plan aquarelle du quartier : la Garonne, le Pont de Pierre et, en rouge, le restaurant sur le Quai Richelieu',
  },
}
