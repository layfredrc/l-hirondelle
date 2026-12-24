// Textes issus de docs/copywriting_complet_l_hirondelle.md — ne rien inventer ici.

import { hours } from './hours'

export type HeroContent = {
  title: string
  /** Grand titre du hero : la promesse (le nom est déjà dans la nav et sur l'enseigne peinte) */
  headline: string
  subtitle: string
  /** Repère rassurant affiché sous le titre (brief client). */
  facts: string[]
  /** Bouton discret pour écourter l'intro animée. */
  skipLabel: string
  /** Bouton de la boucle vidéo du hero (libellés accessibles). */
  video: { pause: string; play: string }
  /** Nom chinois peint sur la devanture, calligraphié à la verticale à droite du hero. */
  cnName: { text: string; pinyin: string; fr: string }
}

export const hero: HeroContent = {
  title: "L'Hirondelle",
  headline: 'Cuisine du Hunan',
  subtitle: 'Face à la Garonne, piment compris.',
  facts: ['43 Quai Richelieu, Bordeaux', 'Menu dès 20,90 €', 'Options végé'],
  skipLabel: 'Passer l’intro',
  video: { pause: 'Mettre la vidéo en pause', play: 'Lire la vidéo' },
  cnName: { text: '湘辣诱惑', pinyin: 'Xiāng Là Yòu Huò', fr: 'Tentation épicée du Hunan' },
}

export type Phone = { display: string; tel: string }

export const contact: { phone: Phone | null; mapsHref: string } = {
  // numéro du restaurant (donné par le propriétaire) : active tous les liens tel: (header, barre mobile, footer)
  phone: { display: '05 56 44 37 34', tel: '+33556443734' },
  mapsHref: "https://www.google.com/maps/search/?api=1&query=L'Hirondelle%2C+43+Quai+Richelieu%2C+33000+Bordeaux",
}

/** Photo du shooting : sans `src`, un emplacement « Photo à venir » marqué s'affiche (jamais une fausse photo). */
export type Photo = { src?: string; alt: string; subject: string; /** Photo d'emprunt (pas la maison) : marquée « Photo d'illustration ». */ stock?: boolean; /** Auteur et licence, affichés quand la licence l'exige (CC BY, CC BY-SA). */ credit?: { text: string; href: string }; /** Bord à garder au recadrage (centré par défaut). */ keep?: 'top' | 'bottom' }

/** Bandeau bleu du premier écran (grammaire « carte de bistro » : court, sec, factuel). */
export const heroBand = {
  name: "L'Hirondelle.",
  kind: 'Cuisine du Hunan',
  lines: [
    'Au 43 Quai Richelieu, face à la Garonne.',
    'Jing et Chen cuisinent le Hunan comme chez eux : piment franc, riz blanc, plats à partager.',
    'Menu dès 20,90 €. Options végé.',
  ],
}

/** L'aplat bleu « la maison » (dessins au trait + Jing & Chen). */
export const house = {
  title: 'La maison de Jing & Chen',
  text: "Jing et Chen étaient chimistes. Contre l'avis de leurs familles, ils ont tout lâché pour ouvrir leur table au bord de la Garonne. Le piment se dose à la demande, du doux au très relevé.",
  link: 'À propos',
}

/**
 * Page « À propos » (/a-propos/), structure de la page About de Fleur. Tout est repris mot pour mot : sous-titre, premier
 * paragraphe et textes « piment » / « à partager » de l'Acte 2 du copywriting, second paragraphe de `house`, intitulés de
 * la troisième phrase de `heroBand` (« piment franc, riz blanc, plats à partager »), riz de `secretMenu.reflex`.
 */
export const about = {
  href: '/a-propos/',
  label: 'À propos',
  title: "À propos de L'Hirondelle",
  subtitle: 'Du Hunan à Bordeaux, le goût sans détour.',
  text: [
    'Derrière la devanture bleue du 43 Quai Richelieu, Jing et Chen perpétuent la cuisine vive et généreuse de leur province natale : le Hunan.',
    house.text,
  ],
  // en attendant le portrait de Jing & Chen : la porte ouverte, recadrée dans la photo de la devanture (sans la plaque du voisin)
  photo: { src: '/photos/porte-soir.webp', keep: 'top', subject: 'Jing & Chen', alt: 'La porte ouverte de L’Hirondelle le soir, sous l’enseigne, avec la salle éclairée au fond' } as Photo,
}

/**
 * Photo libre d'un plat de la carte (辣子鸡), pas celle de la maison : FotoosVanRobin, CC BY-SA 2.0, Wikimedia Commons, convertie en webp.
 * À remplacer par le plat de Jing & Chen.
 */
const laziji: Photo = {
  src: '/photos/poulet-piments-secs.webp',
  stock: true,
  credit: { text: 'FotoosVanRobin, CC BY-SA 2.0', href: 'https://commons.wikimedia.org/wiki/File:La_Zi_Ji_(Chicken_with_Chiles)_(2269517013).jpg' },
  subject: 'poulet croustillant aux piments',
  alt: 'Poulet sauté aux piments séchés, à l’ail et à la ciboule dans un wok',
}

/** La journée en photos, en quinconce (légendes courtes, horaires réels). */
// shortcut: photos provisoires sous Licence Unsplash (gros plans génériques, pas les plats de la maison), à remplacer après le shooting.
// Provenance : porc-piment = Deepak Thapa (unsplash.com/photos/M1sW8G0aCa0) · wok-flammes = Ali Olfian (F8xZFOXw0m4)
// · piments = Shane Kong (dDI3pSF-yK4) · poulet-piments = Ama Journey (ow6AHAKwlMU). terrasse-soir et porte-soir (recadrage) : la devanture, fournie par le client (pas une photo d'emprunt). Légendes volontairement sans nom de plat.
export const day: { caption: string; photo: Photo }[] = [
  { caption: '12 h · Le service du midi commence', photo: { src: '/photos/porc-piment.webp', stock: true, subject: 'un plat du midi sur la table', alt: 'Porc sauté aux piments rouges et à la ciboule' } },
  { caption: '13 h · Le wok, à feu vif', photo: { src: '/photos/wok-flammes.webp', stock: true, subject: 'le wok en action, flammes', alt: 'Flammes qui jaillissent d’un wok sur le feu' } },
  { caption: '19 h · Le piment, frais et entier', photo: { src: '/photos/piments.webp', stock: true, subject: 'piments frais', alt: 'Botte de piments rouges frais' } },
  { caption: '20 h · Un plat à partager, du riz blanc', photo: { src: '/photos/poulet-piments.webp', stock: true, subject: 'plat à partager', alt: 'Poulet sauté aux piments verts et à l’ail dans une assiette creuse' } },
  { caption: '21 h · La terrasse, Quai Richelieu', photo: { src: '/photos/terrasse-soir.webp', keep: 'bottom', subject: 'la terrasse le soir', alt: 'La devanture bleue de L’Hirondelle le soir : la salle éclairée derrière les vitres, deux tables en terrasse sur le trottoir' } },
]

/** Photo plein cadre en tête des avis (la photo de table de Fleur) : la salle, quand le shooting existe. */
export const roomPhoto: Photo = { subject: 'la salle, tables dressées', alt: '' }

/**
 * En attendant la salle : les montagnes du Hunan à l'encre bleue (sources/img/montagne.jpeg, illustration de la maison,
 * détourée), décoratives. Générée par sharp : alpha < 40 effacé, trim au contenu, resize(2400), webp -> public/photos/montagnes-hunan.webp
 */
export const reviewsVisual = { src: '/photos/montagnes-hunan.webp', alt: '' }

export type NavContent = {
  menuLabel: string
  /** La page de la carte (carte/index.html). */
  menuHref: string
  accessLabel: string
  accessHref: string
  reserveLabel: string
  /** Action principale sans numéro : venir (itinéraire), jamais un bouton mort. */
  visitLabel: string
  visitHref: string
  /** Menu plein écran : nom accessible, boutons (lecteurs d'écran) et liens. */
  navigationLabel: string
  openLabel: string
  closeLabel: string
  overlayLinks: { label: string; href: string }[]
}

const DIRECTIONS_HREF = 'https://www.google.com/maps/dir/?api=1&destination=43+Quai+Richelieu%2C+33000+Bordeaux'

export const nav: NavContent = {
  menuLabel: 'La Carte',
  menuHref: '/carte/',
  accessLabel: 'Horaires & Accès',
  accessHref: '#acces',
  reserveLabel: 'Réserver',
  visitLabel: 'Venir ce soir',
  visitHref: DIRECTIONS_HREF,
  navigationLabel: 'Navigation principale',
  // TODO(client) : deux libellés provisoires, absents du copywriting (lus par les lecteurs d'écran, jamais affichés)
  openLabel: 'Ouvrir la navigation',
  closeLabel: 'Fermer la navigation',
  overlayLinks: [
    { label: 'La maison', href: '#maison' },
    { label: about.label, href: about.href },
    { label: 'La carte', href: '/carte/' },
    { label: 'Horaires & accès', href: '#acces' },
    { label: 'Réserver', href: '#reserver' },
  ],
}

/**
 * Réservation en ligne, selon VITE_BOOKING : 'demo' (dans le navigateur, `npm run demo`) ou 'api' (serveur de test).
 * Vide sur le site publié, qui garde la réservation par téléphone.
 */
export const onlineBooking = import.meta.env.VITE_BOOKING !== ''
const testServer = import.meta.env.VITE_BOOKING === 'api'
export const bookingHref = '/reservation/'
/** Commande à emporter : démo seulement (`npm run demo`), aucun serveur ne la reçoit encore. */
export const onlineOrder = import.meta.env.VITE_BOOKING === 'demo'
export const orderHref = '/commander/'
if (onlineBooking) nav.overlayLinks[nav.overlayLinks.length - 1].href = bookingHref
if (onlineOrder) nav.overlayLinks.splice(-1, 0, { label: 'À emporter', href: orderHref })

/** Action principale partout (hero, barre mobile, footer) : réserver en ligne (démo), sinon appeler dès qu'un numéro existe, sinon l'itinéraire. */
export const primaryAction = onlineBooking
  ? { label: nav.reserveLabel, href: bookingHref, external: false }
  : contact.phone
  ? { label: nav.reserveLabel, href: `tel:${contact.phone.tel}`, external: false }
  : { label: nav.visitLabel, href: nav.visitHref, external: true }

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
export type MenuSection = { id: string; label: string; items: MenuItem[]; /** Photo d'ambiance de la section : colonne collée sur desktop, au-dessus du titre sur mobile. */ photo?: Photo }

const MENU_RICE = 'Plat accompagné de riz parfumé ou cantonais.'

/**
 * Carte complète (page /carte/). Un plat sans `price` affiche `priceTbc`, une section vide est masquée.
 * Noms et prix : cartes française et chinoise envoyées par la patronne le 23/12/2026 (orthographe corrigée). Seuls y figurent
 * les plats au même prix sur les deux cartes, plus ceux que le site avait déjà ; les autres attendent ses réponses.
 */
export const fullMenu: { title: string; lede: string; priceTbc: string; sections: MenuSection[] } = {
  title: 'La Carte',
  lede: dishes.onSite.points[1],
  // TODO(client) : prix du Yi Wan Xiang, du bar en marmite, du tofu et du poulet « eau à la bouche » (à confirmer)
  priceTbc: 'Prix à venir',
  sections: [
    {
      id: 'menus',
      label: 'Menus',
      photo: day[0].photo,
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
      photo: day[2].photo,
      items: [
        { name: secret('Kou Shui Ji').name, cn: secret('Kou Shui Ji').cn, note: 'Servi froid, huile pimentée aux cacahuètes torréfiées.', spice: 2 },
        { name: 'Vermicelles de patate douce épicés au vinaigre chinois', cn: '酸辣红薯粉', price: '11,50 €' },
        // TODO(client) : autres entrées de la carte française (nems, raviolis, potage…)
      ],
    },
    {
      id: 'plats',
      label: 'Plats',
      photo: laziji,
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
      photo: day[1].photo,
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

export type InvitationContent = {
  eyebrow: string
  title: string
  /** Titre du bloc « Réserver » (h2 de l'Acte 5 du copywriting). */
  heading: string
  phoneLabel: string
  todayLabel: string
  navLabel: string
  text: string
  /** Libellés repris des intitulés de champs du copywriting (« Adresse », « Horaires »). */
  addressLabel: string
  address: { street: string; city: string }
  hoursLabel: string
  hours: { days: string; slots: string[] }[]
  accessLabel: string
  access: string[]
  callCta: string
  secondaryCta: { label: string; href: string }
  mapLabel: string
  closing: string
}

export const invitation: InvitationContent = {
  eyebrow: 'Nous trouver',
  title: 'Venir',
  heading: 'Poussez la porte du 43 Quai Richelieu',
  phoneLabel: 'Téléphone',
  todayLabel: "Aujourd'hui",
  navLabel: 'Navigation',
  text: 'À deux pas du Pont de Pierre, face à la Garonne.',
  addressLabel: 'Adresse',
  address: { street: '43 Quai Richelieu', city: '33000 Bordeaux' },
  hoursLabel: 'Horaires',
  hours,
  accessLabel: 'Accès',
  // Place de la Bourse est desservie par le tram C, pas le A
  access: ['Tram A & C — Porte de Bourgogne', 'Tram C — Place de la Bourse'],
  callCta: 'Appeler pour réserver',
  secondaryCta: { label: 'Itinéraire Google Maps', href: DIRECTIONS_HREF },
  mapLabel: 'Ouvrir dans Google Maps',
  closing: "L'Hirondelle · Cuisine du Hunan à Bordeaux",
}

export type ReviewsContent = {
  title: string
  rating: { score: string; count: string; source: string }
  /** Posts d'influenceurs et articles de presse : citations verbatim, avec le lien vers la source ; `embed` = afficher le reel dans « Ils en parlent » (code officiel Instagram). */
  mentions: { quote?: string; context: string; author: string; source: string; href: string; embed?: string }[]
  reviews: { text: string; author: string; href?: string }[]
  /** Mention visible tant que les avis Google sont des exemples (bloc affiché en dev seulement). */
  placeholderNote: string
  cta: { label: string; href: string }
}

// mentions : citations verbatim, sources vérifiées. Ne citer que des sources postérieures à la reprise par Jing & Chen.
// TODO(client) : remplacer les avis Google d'exemple par de vrais avis, puis retirer placeholderNote.
export const reviews: ReviewsContent = {
  title: 'Ils en parlent',
  mentions: [
    {
      quote: 'Franchement, un des meilleurs plats de ma vie.',
      context: 'sur le Yi Wan Xiang',
      author: 'Le Guide Ultime',
      source: 'Voir le reel Instagram',
      href: 'https://www.instagram.com/reel/Dgml_WHo1vj/',
      embed: 'https://www.instagram.com/reel/Dgml_WHo1vj/embed/',
    },
    {
      context: 'sur L’Hirondelle',
      author: 'Chi Fan Paris',
      source: 'Voir le reel Instagram',
      href: 'https://www.instagram.com/reel/DdWk-sdsR0V/',
      embed: 'https://www.instagram.com/reel/DdWk-sdsR0V/embed/',
    },
  ],
  rating: { score: '[4,x]', count: '[N] avis', source: 'Google' },
  reviews: [
    { text: '[Avis Google n° 1, copié mot pour mot depuis la fiche, une à trois phrases]', author: '[Prénom, initiale]' },
    { text: '[Avis Google n° 2, copié mot pour mot]', author: '[Prénom, initiale]' },
  ],
  placeholderNote: 'Emplacements : avis réels à coller (visibles en dev seulement)',
  cta: { label: 'Lire les avis sur Google', href: contact.mapsHref },
}

/** Seconde section de la page « À propos » (la « philosophie » de Fleur) : titre, trois sous-blocs, photo. */
export const aboutKitchen = {
  title: hero.headline,
  blocks: [
    {
      name: 'Piment franc',
      text: "Ici, le piment n'est pas là pour masquer, mais pour réveiller. Frais, séché ou fermenté, il dialogue avec l'ail, le gingembre et les bouillons longuement mijotés.",
    },
    { name: 'Riz blanc', text: secretMenu.reflex.text },
    { name: 'Plats à partager', text: 'Une table de cœur, où chaque plat arrive fumant au centre, prêt à être partagé.' },
  ],
  // même photo d'illustration que « 19 h · Le piment » (marquée), jusqu'au shooting
  photo: day[2].photo,
}

/** « La carte » : trois offres en quinconce sur fond gris (grammaire « The Experience » de la référence). */
export const offers = {
  title: 'Ce qu’on sert',
  items: [
    { name: 'La carte', text: 'Les plats de la maison, du Yi Wan Xiang au bar entier en marmite. Le piment se dose à la demande, du doux au très relevé.', action: 'Voir la carte', target: nav.menuHref },
    { name: 'La Carte Secrète', text: 'La carte chinoise, celle des initiés : Shui Zhu Yu, Mei Cai Kou Rou… On vous montre comment la commander.', action: 'L’ouvrir', target: '#carte-secrete' },
    { name: 'Formules', text: 'Menu dès 20,90 €. Options végé. Terrasse sur le Quai Richelieu.', action: 'Horaires & accès', target: '#acces' },
  ],
} as const

/**
 * Démo de réservation en ligne (docs/reservation-poc.md).
 * TODO(client) : textes provisoires, absents du copywriting d'origine ; à valider avant toute mise en ligne.
 */
export const booking = {
  title: 'Réserver une table',
  text: 'Choisissez le jour et l’heure.',
  party: 'Couverts',
  date: 'Date',
  time: 'Heure',
  guests: (n: number) => (n > 1 ? `${n} personnes` : '1 personne'),
  find: 'Trouver une table',
  slotsTitle: 'Choisissez une heure',
  services: { midi: 'Midi', soir: 'Soir' },
  full: 'complet',
  noSlots: 'Plus de table en ligne ce jour-là.',
  nextDay: 'Prochaine table',
  bigParty: (max: number) => `Plus de ${max} personnes ? Appelez-nous.`,
  next: 'Continuer',
  back: 'Modifier',
  detailsTitle: 'À quel nom ?',
  name: 'Nom',
  phone: 'Téléphone',
  note: 'Un mot pour la maison (facultatif)',
  privacy: 'Vos coordonnées servent uniquement à cette réservation.',
  submit: 'Réserver',
  unavailable: 'Cette table vient d’être prise. Choisissez une autre heure.',
  invalid: 'Vérifiez le nom et le numéro de téléphone (10 chiffres).',
  doneTitle: 'C’est réservé',
  doneText: 'Un empêchement ? Appelez-nous.',
  another: 'Autre réservation',
  demo: testServer ? 'Version de test : cette réservation ne compte pas. Pour réserver vraiment :' : 'Démonstration : rien n’est envoyé au restaurant. Pour réserver vraiment :',
  loading: 'Chargement…',
  offline: 'La réservation en ligne ne répond pas. Appelez-nous :',
  failed: 'La réservation n’a pas pu être envoyée. Réessayez, ou appelez-nous.',

  toStaff: 'Voir côté restaurant',
}

/** Réservations fictives de la démo (`day` : 0 = premier jour ouvert). Numéros 06 39 98 : plage réservée à la fiction par l'Arcep. */
export const bookingSamples: { day: number; time: number; party: number; name: string; phone: string; note: string; source: 'site' | 'telephone' }[] = [
  { day: 0, time: 1200, party: 2, name: 'Exemple Martin', phone: '06 39 98 00 01', note: '', source: 'site' },
  { day: 0, time: 1215, party: 4, name: 'Exemple Petit', phone: '06 39 98 00 02', note: 'En terrasse si possible', source: 'telephone' },
  { day: 0, time: 1275, party: 3, name: 'Exemple Roux', phone: '06 39 98 00 03', note: '', source: 'site' },
  { day: 1, time: 750, party: 2, name: 'Exemple Blanc', phone: '06 39 98 00 04', note: '', source: 'telephone' },
  { day: 1, time: 765, party: 5, name: 'Exemple Garnier', phone: '06 39 98 00 05', note: '', source: 'site' },
  { day: 1, time: 1170, party: 6, name: 'Exemple Faure', phone: '06 39 98 00 06', note: 'Anniversaire', source: 'telephone' },
  { day: 1, time: 1200, party: 8, name: 'Exemple Mercier', phone: '06 39 98 00 07', note: '', source: 'site' },
  { day: 1, time: 1200, party: 4, name: 'Exemple Dubois', phone: '06 39 98 00 08', note: '', source: 'site' },
  { day: 1, time: 1215, party: 5, name: 'Exemple Lambert', phone: '06 39 98 00 09', note: 'Chaise haute', source: 'site' },
  { day: 2, time: 1185, party: 2, name: 'Exemple Fontaine', phone: '06 39 98 00 10', note: '', source: 'site' },
]

/** Page de gestion (démo), pour la maison. */
export const staff = {
  title: 'Réservations',
  today: "Aujourd'hui",
  prevDay: 'Jour précédent',
  nextDay: 'Jour suivant',
  pickDay: 'Choisir un jour',
  add: 'Ajouter',
  addTitle: 'Nouvelle réservation',
  edit: 'Modifier',
  editTitle: 'Modifier la réservation',
  save: 'Enregistrer',
  cancel: 'Fermer',
  overbook: 'À cette heure, la salle serait pleine. Vous pouvez enregistrer quand même.',
  empty: 'Aucune réservation.',
  dayOff: 'Fermé ce jour-là.',
  open: 'Ouvert en ligne',
  closed: 'Fermé en ligne',
  peak: (covers: number, seats: number, time: string) => `Au plus fort : ${covers} sur ${seats} à ${time}`,
  calendarHint: 'Sous chaque jour : couverts attendus',
  sourceLabel: 'Origine',
  statusLabel: 'Statut',
  more: 'Autres actions',
  undo: 'Défaire',
  source: { site: 'Site', telephone: 'Téléphone' },
  status: { confirmed: 'Attendus', seated: 'Arrivés', noshow: 'Pas venus', cancelled: 'Annulée' },
  actions: { seated: 'Arrivés', noshow: 'Pas venus', cancelled: 'Annuler la réservation', confirmed: 'Rétablir' },
  settings: 'Réglages',
  settingsText: 'Ils décident des heures proposées aux clients sur le site.',
  settingsLabels: {
    seats: 'Couverts en même temps',
    duration: 'Durée d’une table (min)',
    lastArrival: 'Dernière arrivée avant la fin du service (min)',
    maxParty: 'Couverts maximum en ligne',
    notice: 'Délai minimum avant l’arrivée (min)',
  },
  saved: 'Réglages enregistrés.',
  note: 'Note',
  demo: testServer ? 'Version de test : réservations d’essai.' : 'Démonstration : réservations fictives, gardées dans ce navigateur. Pas de mot de passe.',
  loginTitle: 'Gestion des réservations',
  password: 'Mot de passe',
  login: 'Se connecter',
  logout: 'Se déconnecter',
  wrongPassword: 'Mot de passe incorrect.',
  busy: 'Trop d’essais. Attendez un quart d’heure.',
  offline: 'Le serveur ne répond pas.',
  retry: 'Réessayer',
  stale: 'Connexion perdue : la liste n’est peut-être plus à jour.',
  failed: 'Pas enregistré. Vérifiez la connexion et réessayez.',
  reset: 'Remettre à zéro',
  toSite: 'Voir côté client',
}

/**
 * Démo de commande à emporter (docs/commande-poc.md).
 * TODO(client) : textes provisoires, absents du copywriting d'origine ; à valider avant toute mise en ligne.
 */
export const order = {
  title: 'À emporter',
  text: 'Commandez ici, retirez au restaurant. Vous payez sur place.',
  link: 'Commander à emporter',
  open: 'Commandes ouvertes',
  paused: 'Commandes en ligne suspendues.',
  minimum: (euros: string) => `Minimum : ${euros}`,
  pickup: 'Retrait',
  address: 'Adresse',
  change: 'Modifier',
  sections: 'Rubriques de la carte',
  soldOut: 'Épuisé',
  illustration: 'Illustration',
  illustrationLong: 'Photo d’illustration',
  credits: 'Photos d’illustration, Wikimedia Commons :',
  add: (name: string) => `Ajouter : ${name}`,
  choose: (name: string) => `Choisir : ${name}`,
  inCart: (n: number) => `${n} au panier`,
  less: 'Un de moins',
  more: 'Un de plus',
  required: 'Choisissez une option.',
  dishNote: 'Une précision pour la cuisine (facultatif)',
  addToCart: 'Ajouter',
  update: 'Mettre à jour',
  close: 'Fermer',
  cart: 'Panier',
  viewCart: 'Voir le panier',
  empty: 'Le panier est vide.',
  edit: 'Modifier',
  remove: 'Retirer',
  total: 'Total',
  payOnSite: 'À régler au restaurant, au retrait.',
  missing: (euros: string) => `Encore ${euros} pour atteindre le minimum.`,
  removeSoldOut: 'Un plat vient d’être épuisé. Retirez-le pour continuer.',
  checkout: 'Commander',
  pickupTitle: 'Quand venez-vous ?',
  asap: 'Dès que possible',
  later: 'Choisir une heure',
  day: 'Jour',
  time: 'Heure',
  save: 'Valider',
  timeGone: 'L’heure choisie n’est plus libre. Vérifiez le nouveau retrait avant de commander.',
  noPickup: 'Plus de retrait possible en ligne pour le moment. Appelez-nous :',
  detailsTitle: 'À quel nom ?',
  privacy: 'Vos coordonnées servent uniquement à cette commande.',
  submit: 'Envoyer la commande',
  back: 'Revenir au panier',
  doneTitle: 'C’est commandé',
  number: (n: number) => `Commande n° ${n}`,
  status: { new: 'Reçue', preparing: 'En préparation', ready: 'Prête, on vous attend', collected: 'Retirée. Bon appétit !', cancelled: 'Annulée par le restaurant. Appelez-nous.' },
  problem: 'Un problème ? Appelez-nous.',
  another: 'Nouvelle commande',
}

/** Commandes fictives de la démo (`slot` : rang du retrait dans le premier jour ouvert). Numéros réservés à la fiction par l'Arcep. */
export const orderSamples: { slot: number; name: string; phone: string; status: 'new' | 'preparing' | 'ready'; items: { name: string; qty: number; note?: string }[] }[] = [
  { slot: 0, name: 'Exemple Martin', phone: '06 39 98 00 01', status: 'ready', items: [{ name: 'Mapo Tofu', qty: 1 }, { name: 'Riz blanc', qty: 1 }] },
  { slot: 0, name: 'Exemple Petit', phone: '06 39 98 00 02', status: 'preparing', items: [{ name: 'Poulet Gong Bao', qty: 2, note: 'Sans cacahuètes' }, { name: 'Riz cantonais', qty: 2 }] },
  { slot: 1, name: 'Exemple Roux', phone: '06 39 98 00 03', status: 'new', items: [{ name: 'Porc sauté aux piments verts', qty: 1, note: 'Peu pimenté' }, { name: 'Nouilles à la façon de Wuhan', qty: 1 }, { name: 'Riz blanc', qty: 2 }] },
]

/** Écran des commandes, côté restaurant (démo). */
export const staffOrders = {
  views: 'Écrans',
  title: 'Commandes',
  accepting: 'Commandes ouvertes',
  pausedLabel: 'Commandes suspendues',
  dishes: 'Plats épuisés',
  dishesText: 'Un plat épuisé reste affiché sur le site, sans pouvoir être commandé.',
  settingsText: 'Ils décident des heures de retrait proposées aux clients.',
  settingsLabels: { prep: 'Temps de préparation (min)', perSlot: 'Commandes par quart d’heure', minimum: 'Montant minimum (€), 0 = aucun' },
  columns: { new: 'Nouvelles', preparing: 'En préparation', ready: 'Prêtes' },
  next: { new: 'Préparer', preparing: 'Prête', ready: 'Remise au client' },
  emptyColumn: 'Rien pour l’instant.',
  done: 'Terminées',
  status: { new: 'Nouvelle', preparing: 'En préparation', ready: 'Prête', collected: 'Remise', cancelled: 'Annulée' },
  cancel: 'Annuler la commande',
  toSite: 'Voir côté client',
}
