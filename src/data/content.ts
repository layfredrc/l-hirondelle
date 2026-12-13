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
      image: { src: '/assets/yi-wan-xiang.webp', width: 1103, height: 1400, alt: 'Aquarelle du Yi Wan Xiang' },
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
      image: { src: '/assets/mei-cai-kou-rou.webp', width: 941, height: 1200, alt: 'Aquarelle de la poitrine de porc aux légumes marinés' },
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
