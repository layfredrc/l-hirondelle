// Textes issus de docs/copywriting_complet_l_hirondelle.md — ne rien inventer ici.

export type HeroContent = {
  scrollHint: string
  eyebrow: string
  title: string
  subtitle: string
}

export const hero: HeroContent = {
  scrollHint: "Faites défiler pour suivre l'hirondelle",
  eyebrow: '43 Quai Richelieu · Bordeaux',
  title: "L'Hirondelle",
  subtitle: 'Cuisine du Hunan, entre brumes lointaines et quais de Garonne.',
}

export type StoryContent = {
  eyebrow: string
  title: string
  paragraphs: [string, string]
  /** Ornement vertical (DA « marges de manuscrit ») : 湖南 = Hunan. Pas dans le copywriting, à valider avec le client. */
  margin: string
  /** Mot du premier paragraphe mis en vermillon (mise en forme, pas de texte ajouté). */
  accent: string
  image: { src: string; width: number; height: number; alt: string }
}

export const story: StoryContent = {
  eyebrow: "L'histoire",
  title: 'Du Hunan à Bordeaux, le goût sans détour.',
  paragraphs: [
    "Derrière la devanture bleue du 43 Quai Richelieu, Jing et Chen perpétuent la cuisine vive et généreuse de leur province natale : le Hunan. Ici, le piment n'est pas là pour masquer, mais pour réveiller. Frais, séché ou fermenté, il dialogue avec l'ail, le gingembre et les bouillons longuement mijotés.",
    'Une table de cœur, où chaque plat arrive fumant au centre, prêt à être partagé.',
  ],
  margin: '湖南',
  accent: 'réveiller',
  // alt descriptif (accessibilité), pas un texte marketing
  image: {
    src: '/assets/piments-hunan.webp',
    width: 1307,
    height: 839,
    alt: "Aquarelle : piments rouges frais et hachés, pâte de piment dans un bol de porcelaine bleue, tête d'ail",
  },
}

export type NavContent = { reserveLabel: string; reserveHref: string }

export const nav: NavContent = {
  reserveLabel: 'Réserver',
  // TODO(client) : lien de réservation définitif (TheFork, téléphone, formulaire…)
  reserveHref: '#reserver',
}

export type Illustration = { src: string; width: number; height: number; alt: string }

export type Dish = {
  name: string
  cn: string
  pinyin?: string
  tag: string
  description: string
  image: Illustration
}

export type DishesContent = { eyebrow: string; title: string; lede: string; dishes: Dish[] }

// Ordre du copywriting. Le premier (signature) est mis en avant par la mise en page.
export const dishes: DishesContent = {
  eyebrow: 'La Table',
  title: 'Les signatures de la maison',
  lede: 'Cinq plats qui racontent notre cuisine, servis en porcelaine ou en marmite brûlante.',
  dishes: [
    {
      name: 'Yi Wan Xiang',
      cn: '一碗香',
      tag: 'Plat signature',
      description:
        "Littéralement « Un bol de parfum ». Un grand classique du Hunan où les saveurs sautées au wok s'équilibrent entre chaleur franche et arômes profonds.",
      image: { src: '/assets/yi-wan-xiang.webp', width: 1097, height: 1400, alt: 'Aquarelle du Yi Wan Xiang' },
    },
    {
      name: 'Marmite de poisson aux quatre piments',
      cn: '水煮鱼',
      pinyin: 'Shui Zhu Yu',
      tag: 'Épicé & parfumé',
      description:
        'Filets de poisson pochés dans un bouillon rouge vermillon infusé au poivre du Sichuan, ail frais et piments entiers.',
      image: { src: '/assets/shui-zhu-yu.webp', width: 970, height: 1200, alt: 'Aquarelle de la marmite de poisson aux quatre piments' },
    },
    {
      name: 'Poitrine de porc aux légumes marinés',
      cn: '梅菜扣肉',
      pinyin: 'Mei Cai Kou Rou',
      tag: 'Tradition familiale',
      description:
        'Tranches de porc confites et fondantes, longuement cuites à la vapeur sur un lit de légumes moutarde séchés et parfumés.',
      image: { src: '/assets/mei-cai-kou-rou.webp', width: 945, height: 1200, alt: 'Aquarelle de la poitrine de porc aux légumes marinés' },
    },
    {
      name: 'Poulet croustillant aux piments et poivrons',
      cn: '辣子鸡',
      tag: 'Croustillant',
      description:
        'Morceaux de poulet dorés et croquants, sautés à feu vif avec poivrons frais, oignons nouveaux et éclats de piments séchés.',
      image: { src: '/assets/poulet-croustillant.webp', width: 995, height: 1200, alt: 'Aquarelle du poulet croustillant aux piments et poivrons' },
    },
    {
      name: 'Bar entier en marmite au gingembre',
      cn: '姜葱焖鲈鱼',
      tag: 'À partager',
      description:
        'Un bar entier mijoté en marmite de terre cuite, relevé de lamelles de gingembre frais, ciboule et sauce soja délicate.',
      image: { src: '/assets/bar-marmite.webp', width: 1200, height: 1176, alt: 'Aquarelle du bar entier en marmite au gingembre' },
    },
  ],
}

/** 0 = aucune icône (plat sans piment). */
export type SpiceLevel = 0 | 1 | 2 | 3

export type SecretDish = { cn: string; pinyin: string; name: string; spice: SpiceLevel; word: string }

export type SecretMenuContent = {
  hook: string
  sealLabel: string
  eyebrow: string
  title: string
  intro: string
  wordLabel: string
  dishes: SecretDish[]
}

// Acte 4 — Doublons volontaires avec l'Acte 3 (水煮鱼, 梅菜扣肉) : à signaler au client.
export const secretMenu: SecretMenuContent = {
  hook: "Il existe une autre carte. Celle que l'on ne tend pas toujours du premier coup — la cuisine du Hunan sans filtre, telle que Jing et Chen la préparent pour leurs proches.",
  sealLabel: 'Appuyer sur le sceau pour ouvrir la Carte Secrète',
  eyebrow: '秘 · Pour les initiés',
  title: 'La Carte Secrète',
  intro: 'Demandez-la à table. Les recettes authentiques, sans compromis sur les épices.',
  wordLabel: 'Le mot de la cuisine',
  dishes: [
    {
      cn: '水煮鱼',
      pinyin: 'Shui Zhu Yu',
      name: 'Poisson au bouillon ardent',
      spice: 3,
      word: "À commander avec un grand bol de riz blanc — et surtout, ne buvez pas d'eau.",
    },
    {
      cn: '湘辣豆腐',
      pinyin: 'Xiang La Dou Fu',
      name: 'Tofu mijoté façon Hunan',
      spice: 2,
      word: "Fondant à cœur, relevé juste ce qu'il faut : le plat réconfort des soirs d'hiver.",
    },
    {
      cn: '梅菜扣肉',
      pinyin: 'Mei Cai Kou Rou',
      name: 'Porc braisé aux légumes confits',
      // 0 et non 1 : cohérent avec « Zéro piment » (décision client, le copywriting indiquait 1/3)
      spice: 0,
      word: 'Zéro piment, 100 % patience. Le plat des grands dimanches en famille.',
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

export type InvitationContent = {
  eyebrow: string
  title: string
  text: string
  /** Libellés repris des intitulés de champs du copywriting (« Adresse », « Horaires »). */
  addressLabel: string
  address: { street: string; city: string }
  hoursLabel: string
  // TODO(client) : horaires « à confirmer avec Jing & Chen »
  hours: { days: string; slots: string }
  primaryCta: { label: string; href: string }
  secondaryCta: { label: string; href: string }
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
  hours: { days: 'Du mardi au dimanche', slots: '12h00 – 14h30 / 19h00 – 22h30' },
  // TODO(client) : même lien de réservation que la nav (TheFork, téléphone, formulaire…)
  primaryCta: { label: 'Réserver une table', href: nav.reserveHref },
  secondaryCta: {
    label: "Voir l'itinéraire",
    href: 'https://www.google.com/maps/dir/?api=1&destination=43+Quai+Richelieu%2C+33000+Bordeaux',
  },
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
