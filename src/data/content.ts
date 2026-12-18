// Textes issus de docs/copywriting_complet_l_hirondelle.md — ne rien inventer ici.

export type HeroContent = {
  title: string
  /** Grand titre du hero : la promesse (le nom est déjà dans la nav et sur l'enseigne peinte) */
  headline: string
  subtitle: string
  /** Repère rassurant affiché sous le titre (brief client). */
  facts: string[]
  /** Bouton discret pour écourter l'intro animée. */
  skipLabel: string
  /** Nom chinois peint sur la devanture, calligraphié à la verticale à droite du hero. */
  cnName: { text: string; pinyin: string; fr: string }
}

export const hero: HeroContent = {
  title: "L'Hirondelle",
  headline: 'Cuisine du Hunan',
  subtitle: 'Face à la Garonne, piment compris.',
  facts: ['43 Quai Richelieu, Bordeaux', 'Menu dès 20,90 €', 'Options végé'],
  skipLabel: 'Passer',
  cnName: { text: '湘辣诱惑', pinyin: 'Xiāng Là Yòu Huò', fr: 'Tentation épicée du Hunan' },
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
  /** Photo de Jing & Chen : remplace le cadre d'attente dès que ce champ est rempli. */
  photo?: { src: string; width: number; height: number; alt: string }
  photoCaption: string
  /** Repères maison : un mot fort + son détail. */
  facts: { lead: string; detail: string }[]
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
  photoCaption: 'Jing & Chen en cuisine — photo à venir',
  facts: [
    { lead: '2 cartes', detail: 'française & chinoise' },
    { lead: 'Au wok', detail: 'cuisiné minute' },
    { lead: 'Dès 20,90 €', detail: 'menu · options végé' },
    { lead: 'Terrasse', detail: 'Quai Richelieu' },
  ],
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
    points: ['Menu dès 20,90 €', 'Piment dosé à la demande, du doux au très relevé', 'Options végétariennes à la carte'],
  },
  // TODO(client) : niveaux de piment et badges à valider avec Jing & Chen
  dishes: [
    {
      name: 'Yi Wan Xiang',
      cn: '一碗香',
      description:
        "Littéralement « Un bol de parfum ». Un grand classique du Hunan où les saveurs sautées au wok s'équilibrent entre chaleur franche et arômes profonds.",
      image: { src: '/assets/yi-wan-xiang.webp', width: 1097, height: 1400, alt: 'Aquarelle du Yi Wan Xiang' },
      spice: 2,
      tags: ['Option végé'],
    },
    {
      name: 'Poulet croustillant aux piments et poivrons',
      cn: '辣子鸡',
      description:
        'Morceaux de poulet dorés et croquants, sautés à feu vif avec poivrons frais, oignons nouveaux et éclats de piments séchés.',
      image: { src: '/assets/poulet-croustillant.webp', width: 995, height: 1200, alt: 'Aquarelle du poulet croustillant aux piments et poivrons' },
      spice: 2,
      tags: ['À partager'],
    },
    {
      name: 'Bar entier en marmite au gingembre',
      cn: '姜葱焖鲈鱼',
      description:
        'Un bar entier mijoté en marmite de terre cuite, relevé de lamelles de gingembre frais, ciboule et sauce soja délicate.',
      image: { src: '/assets/bar-marmite.webp', width: 1200, height: 1176, alt: 'Aquarelle du bar entier en marmite au gingembre' },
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
  /** Encart « Le réflexe du Hunan » : comment composer sa commande. */
  reflex: { label: string; text: string }
  /** Modale « Montrer en salle » : le nom du plat en très grand, téléphone tendu vers Jing ou Chen. */
  show: { hint: string; aria: string; eyebrow: string; close: string; noSpice: string }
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
  reflex: {
    label: 'Le réflexe du Hunan',
    text: 'Pour apprécier la carte chinoise, commandez un plat pimenté, un plat doux et du riz blanc à partager.',
  },
  show: { hint: 'Montrer en salle', aria: 'Montrer en salle :', eyebrow: 'À montrer en salle', close: 'Fermer', noSpice: 'Sans piment' },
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
      label: 'Menus',
      // TODO(client) : formules exactes (midi / soir, composition)
      items: [{ name: 'Menu', note: '[Composition à confirmer]', price: 'dès 20,90 €' }],
    },
    {
      id: 'entrees',
      label: 'Entrées',
      items: [
        { name: secret('Kou Shui Ji').name, cn: secret('Kou Shui Ji').cn, note: 'Servi froid, huile pimentée aux cacahuètes torréfiées.', spice: 2 },
        // TODO(client) : entrées de la carte
        { name: '[Raviolis, brioches vapeur… à confirmer]', price: '' },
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
      id: 'riz',
      label: 'Riz & Accompagnements',
      // TODO(client) : accompagnements et prix
      items: [
        { name: 'Riz blanc', cn: '米饭', note: 'Le compagnon des plats pimentés.' },
        { name: '[Riz sauté, nouilles, légumes sautés… à confirmer]', price: '' },
      ],
    },
    {
      id: 'vege',
      label: 'Options Végé',
      items: [
        { name: secret('Xiang La Dou Fu').name, cn: secret('Xiang La Dou Fu').cn, note: '[Version végétarienne à confirmer]', spice: 2 },
        { name: '[Autres options végétariennes à confirmer]', price: '' },
      ],
    },
    {
      id: 'desserts',
      label: 'Desserts & Thés',
      // TODO(client) : desserts et sélection de thés
      items: [
        { name: '[Desserts à confirmer]', price: '' },
        { name: '[Thés chinois à confirmer]', cn: '茶', price: '' },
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
  phoneMissing: string
  accessLabel: string
  access: string[]
  callCta: string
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
  phoneMissing: '[Téléphone à confirmer]',
  accessLabel: 'Accès',
  // Place de la Bourse est desservie par le tram C, pas le A
  access: ['Tram A & C — Porte de Bourgogne', 'Tram C — Place de la Bourse'],
  callCta: 'Appeler pour réserver',
  secondaryCta: {
    label: 'Itinéraire Google Maps',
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

export type ReviewsContent = {
  title: string
  rating: { score: string; count: string; source: string }
  reviews: { text: string; author: string }[]
  /** Mention visible tant que les avis sont des exemples. */
  placeholderNote: string
  cta: { label: string; href: string }
}

// TODO(client) : remplacer note, nombre d'avis et citations par les vrais avis Google Maps (puis retirer placeholderNote)
export const reviews: ReviewsContent = {
  title: "Ce qu'en disent les habitués",
  rating: { score: '[4,x]', count: '[N] avis', source: 'Google' },
  reviews: [
    { text: 'Le Yi Wan Xiang vaut le détour à lui seul : parfumé, relevé juste comme il faut.', author: '[Prénom · avis Google]' },
    { text: 'Demandez la carte chinoise ! On sort des sentiers battus, et Jing guide volontiers.', author: '[Prénom · avis Google]' },
    { text: 'Accueil adorable face à la Garonne. On est reparti avec l’envie de revenir.', author: '[Prénom · avis Google]' },
  ],
  placeholderNote: 'Exemple — à remplacer par un vrai avis',
  cta: { label: 'Lire les avis sur Google', href: contact.mapsHref },
}
