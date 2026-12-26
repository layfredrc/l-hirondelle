// Textes issus de docs/copywriting_complet_l_hirondelle.md — ne rien inventer ici.

import { hours, restaurant } from './hours'
import { menu, secretMenu, type MenuSection as CarteSection } from './menu'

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
  // numéro du restaurant (hours.ts, donné par le propriétaire) : active tous les liens tel: (header, barre mobile, footer)
  phone: restaurant.phone,
  mapsHref: restaurant.mapsHref,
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
  text: "Jing et Chen étaient chimistes. Contre l'avis de leurs familles, ils ont tout lâché pour ouvrir leur table au bord de la Garonne. Une grande partie des épices vient directement du Hunan. Le piment se dose à la demande, du doux au très relevé.",
  link: 'À propos',
}

/**
 * Page « À propos » (/a-propos/), structure de la page About de Fleur. Tout est repris mot pour mot, complété par l'introduction de la
 * carte papier (26/12/2026 : épices importées, vinaigre, piment réduit ou enlevé) : sous-titre, premier
 * paragraphe et textes « piment » / « à partager » de l'Acte 2 du copywriting, second paragraphe de `house`, intitulés de
 * la troisième phrase de `heroBand` (« piment franc, riz blanc, plats à partager »), riz de `secretMenu.reflex`.
 */
export const about = {
  href: '/a-propos/',
  label: 'À propos',
  title: "À propos de L'Hirondelle",
  subtitle: 'Du Hunan à Bordeaux, le goût sans détour.',
  text: [
    'Derrière la devanture bleue du 43 Quai Richelieu, Jing et Chen perpétuent la cuisine vive et généreuse de leur province natale : le Hunan. Une cuisine traditionnelle et innovante, avec différentes variétés de piments, des légumes et du vinaigre chinois.',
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
  /** Lien vers la commande en ligne (header, menu burger, footer) : libellé choisi par le client, 25/12/2026. */
  orderLabel: string
  /** Menu plein écran : nom accessible, boutons (lecteurs d'écran) et liens. */
  navigationLabel: string
  openLabel: string
  closeLabel: string
  overlayLinks: { label: string; href: string }[]
}

const DIRECTIONS_HREF = 'https://www.google.com/maps/dir/?api=1&destination=43+Quai+Richelieu%2C+33000+Bordeaux'

export const bookingHref = '/reservation/'
export const orderHref = '/commander/'

export const nav: NavContent = {
  menuLabel: 'La Carte',
  menuHref: '/carte/',
  accessLabel: 'Horaires & Accès',
  accessHref: '#acces',
  reserveLabel: 'Réserver',
  orderLabel: 'Click & Collect',
  navigationLabel: 'Navigation principale',
  // TODO(client) : deux libellés provisoires, absents du copywriting (lus par les lecteurs d'écran, jamais affichés)
  openLabel: 'Ouvrir la navigation',
  closeLabel: 'Fermer la navigation',
  overlayLinks: [
    { label: 'La maison', href: '#maison' },
    { label: about.label, href: about.href },
    { label: 'La carte', href: '/carte/' },
    { label: 'Horaires & accès', href: '#acces' },
    { label: 'Click & Collect', href: orderHref },
    { label: 'Réserver', href: bookingHref },
  ],
}

/** Réservation et commande en ligne : le serveur (api/) partout, ou le navigateur seul avec `npm run demo` (VITE_BOOKING=demo). */
const testServer = import.meta.env.VITE_BOOKING === 'api'

/** Action principale partout (hero, header, barre mobile) : réserver en ligne. */
export const primaryAction = { label: nav.reserveLabel, href: bookingHref }

export * from './menu'
export type MenuSection = CarteSection & { /** Photo d'ambiance de la section : colonne collée sur desktop, au-dessus du titre sur mobile. */ photo?: Photo }

const menuPhotos: Record<string, Photo> = { menus: day[0].photo, entrees: day[2].photo, plats: laziji, riz: day[1].photo }
/** La carte de menu.ts, avec ses photos (page /carte/). */
export const fullMenu = { ...menu, sections: menu.sections.map((s): MenuSection => ({ ...s, photo: menuPhotos[s.id] })) }

export type InvitationContent = {
  eyebrow: string
  title: string
  /** Titre du bloc « Réserver » (h2 de l'Acte 5 du copywriting). */
  heading: string
  todayLabel: string
  navLabel: string
  text: string
  /** Libellés repris des intitulés de champs du copywriting (« Adresse », « Horaires »). */
  addressLabel: string
  address: { street: string; city: string }
  hoursLabel: string
  hours: { days: string; slots: string[] }[]
  closureLabel: string
  closuresLabel: string
  accessLabel: string
  access: string[]
  secondaryCta: { label: string; href: string }
  mapLabel: string
  closing: string
}

export const invitation: InvitationContent = {
  eyebrow: 'Nous trouver',
  title: 'Venir',
  heading: 'Poussez la porte du 43 Quai Richelieu',
  todayLabel: "Aujourd'hui",
  navLabel: 'Navigation',
  text: 'À deux pas du Pont de Pierre, face à la Garonne.',
  addressLabel: 'Adresse',
  address: { street: restaurant.street, city: restaurant.city },
  hoursLabel: 'Horaires',
  hours,
  closureLabel: 'Fermeture exceptionnelle',
  closuresLabel: 'Fermetures exceptionnelles',
  accessLabel: 'Accès',
  // Place de la Bourse est desservie par le tram C, pas le A
  access: ['Tram A & C — Porte de Bourgogne', 'Tram C — Place de la Bourse'],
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
    {
      context: 'sur L’Hirondelle',
      author: 'Rototo',
      source: 'Voir le reel Instagram',
      href: 'https://www.instagram.com/reel/DezegIdA9CU/',
      embed: 'https://www.instagram.com/reel/DezegIdA9CU/embed/',
    },
    {
      context: 'sur L’Hirondelle',
      author: 'Alicia Dorey',
      source: 'Voir le reel Instagram',
      href: 'https://www.instagram.com/reel/DaibpKOs84V/',
      embed: 'https://www.instagram.com/reel/DaibpKOs84V/embed/',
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
      text: "Ici, le piment n'est pas là pour masquer, mais pour réveiller. Frais, séché ou fermenté, il dialogue avec l'ail, le gingembre et les bouillons longuement mijotés. Rouge, vert ou blanc, le chef l'importe lui-même du Hunan. Sur simple demande, le piment se réduit ou s'enlève.",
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
    { name: 'La Carte Secrète', text: 'Onze plats de la carte chinoise, absents de la carte française. On vous montre comment les commander.', action: 'La lire', target: '#carte-secrete' },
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
  email: 'E-mail',
  note: 'Un mot pour la maison (facultatif)',
  privacy: 'Vos coordonnées servent uniquement à cette réservation.',
  submit: 'Réserver',
  unavailable: 'Cette table vient d’être prise. Choisissez une autre heure.',
  invalid: 'Vérifiez le nom, le téléphone (10 chiffres) et l’e-mail.',
  doneTitle: 'C’est réservé',
  mailTo: (address: string) => `Un e-mail de confirmation part à ${address}. Rien reçu ? Regardez dans les indésirables.`,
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
  groups: { late: 'En retard', unanswered: 'Sans réponse', coming: 'À venir', seated: 'Arrivés', off: 'Annulées et pas venus' },
  allIn: 'Tout le monde est arrivé.',
  lateBy: (n: number) => `${n} min de retard`,
  inMin: (n: number) => (n === 0 ? 'maintenant' : `dans ${n} min`),
  openCard: 'Ouvrir la fiche',
  moveTo: 'Décaler à',
  moveHint: 'Le client ne reçoit pas d’e-mail.',
  moved: (name: string, time: string) => `${name} : attendus à ${time}`,
  walkIn: 'Sans réservation',
  walkInAdd: 'Installer sans réservation',
  walkInHint: (time: string) => `Combien de personnes ? Installées à ${time}.`,
  walkInDone: (covers: string) => `${covers} : installés sans réservation`,
  partyMore: 'Plus de 8',
  pastSlot: 'passée',
  search: 'Nom ou téléphone',
  results: 'Réservations à venir',
  noResult: 'Rien à venir à ce nom ni à ce numéro.',
  inHistory: 'Chercher dans l’historique',
  newBooking: (name: string, day: string, time: string, covers: string) => `Nouvelle réservation : ${name}, ${day} à ${time}, ${covers}`,
  newBookings: (n: number) => `${n} nouvelles réservations`,
  see: 'Voir',
  open: 'Ouvert',
  closed: 'Fermé',
  closeDay: 'Fermer la journée',
  reopenDay: 'Rouvrir la journée',
  closedDone: (what: string) => `${what} : fermé, le site l’affiche`,
  reopenedDone: (what: string) => `${what} : rouvert`,
  closedTitle: { all: 'Fermé toute la journée', midi: 'Fermé le midi', soir: 'Fermé le soir' },
  closedText: 'Le site l’affiche, et ne prend plus ni réservation ni Click & Collect pour ce moment-là.',
  toWarn: 'À prévenir : ces demandes ne sont pas annulées toutes seules.',
  orderNumber: (n: number) => `Commande n° ${n}`,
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
  emailOptional: 'E-mail (facultatif)',
  mailFailed: 'E-mail non parti : appelez le client',
  loginTitle: 'Gestion',
  password: 'Mot de passe',
  login: 'Se connecter',
  logout: 'Se déconnecter',
  wrongPassword: 'Mot de passe incorrect.',
  busy: 'Trop d’essais. Attendez un quart d’heure.',
  offline: 'Le serveur ne répond pas.',
  loading: 'Chargement…',
  retry: 'Réessayer',
  stale: 'Connexion perdue : la liste n’est peut-être plus à jour.',
  failed: 'Pas enregistré. Vérifiez la connexion et réessayez.',
  reset: 'Remettre à zéro',
}

/**
 * Commande à emporter (docs/commande-poc.md), démo ou serveur de test.
 * TODO(client) : textes provisoires, absents du copywriting d'origine ; à valider avant toute mise en ligne.
 */
export const order = {
  title: 'À emporter',
  text: 'Commandez ici, retirez au restaurant. Vous payez sur place.',
  link: 'Commander à emporter',
  open: 'Commandes ouvertes',
  paused: 'Le Click & Collect est fermé pour le moment.',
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
  changed: 'La carte vient de changer. Rechargez la page, puis vérifiez le panier.',
  failed: 'La commande n’a pas pu être envoyée. Réessayez, ou appelez-nous.',
  offline: 'La commande en ligne ne répond pas. Appelez-nous :',
  demo: testServer ? 'Version de test : cette commande ne sera pas préparée. Pour commander vraiment :' : 'Démonstration : rien n’est envoyé au restaurant. Pour commander vraiment :',
  timeGone: 'L’heure choisie n’est plus libre. Vérifiez le nouveau retrait avant de commander.',
  noPickup: 'Plus de retrait possible en ligne pour le moment. Appelez-nous :',
  detailsTitle: 'À quel nom ?',
  privacy: 'Vos coordonnées servent uniquement à cette commande.',
  submit: 'Envoyer la commande',
  back: 'Revenir au panier',
  doneTitle: 'C’est commandé',
  number: (n: number) => `Commande n° ${n}`,
  status: { new: 'Reçue', preparing: 'Acceptée, en préparation', ready: 'Prête, on vous attend', collected: 'Retirée. Bon appétit !', cancelled: 'Annulée par le restaurant. Appelez-nous.' },
  problem: 'Un problème ? Appelez-nous.',
  another: 'Nouvelle commande',
}

/** Commandes fictives de la démo (`slot` : rang du retrait dans le premier jour ouvert). Numéros réservés à la fiction par l'Arcep. */
export const orderSamples: { slot: number; name: string; phone: string; status: 'new' | 'preparing' | 'ready'; items: { name: string; qty: number; note?: string }[] }[] = [
  { slot: 0, name: 'Exemple Martin', phone: '06 39 98 00 01', status: 'ready', items: [{ name: 'Mapo Tofu', qty: 1 }, { name: 'Riz blanc', qty: 1 }] },
  { slot: 0, name: 'Exemple Petit', phone: '06 39 98 00 02', status: 'preparing', items: [{ name: 'Poulet Gong Bao', qty: 2, note: 'Sans cacahuètes' }, { name: 'Riz cantonais', qty: 2 }] },
  { slot: 1, name: 'Exemple Roux', phone: '06 39 98 00 03', status: 'new', items: [{ name: 'Porc sauté aux piments verts', qty: 1, note: 'Peu pimenté' }, { name: 'Nouilles à la façon de Wuhan', qty: 1 }, { name: 'Riz blanc', qty: 2 }] },
]

/** Écran des commandes, côté restaurant. */
export const staffOrders = {
  views: 'Écrans',
  title: 'Commandes',
  arrived: (n: number, name: string) => `Nouvelle commande : n° ${n}, ${name}`,
  soundOn: 'Couper le son',
  soundOff: 'Activer le son',
  soundBlocked: 'Le navigateur bloque le son. Touchez l’écran pour l’activer.',
  accepting: 'Click & Collect ouvert',
  pausedLabel: 'Click & Collect fermé',
  dishes: 'Plats épuisés',
  dishesText: 'Un plat épuisé reste affiché sur le site, sans pouvoir être commandé.',
  settingsText: 'Ils décident des heures de retrait proposées aux clients.',
  settingsLabels: { prep: 'Temps de préparation (min)', perSlot: 'Commandes par quart d’heure', minimum: 'Montant minimum (€), 0 = aucun' },
  columns: { new: 'À accepter', preparing: 'Acceptées', ready: 'Prêtes' },
  next: { new: 'Accepter', preparing: 'Prête', ready: 'Remise au client' },
  back: (status: string) => `Revenir à « ${status} »`,
  restore: 'Rétablir',
  readySent: 'E-mail « prête » déjà envoyé : prévenez le client.',
  emptyColumn: 'Rien pour l’instant.',
  done: 'Terminées',
  status: { new: 'À accepter', preparing: 'Acceptée', ready: 'Prête', collected: 'Remise', cancelled: 'Annulée' },
  cancel: 'Annuler la commande',
  reprint: 'Réimprimer le ticket',
  reprinting: (n: number) => `Ticket n° ${n} envoyé à l’imprimante`,
  ticketLate: 'Ticket pas encore imprimé',
  printer: {
    unknown: 'L’imprimante ne s’est pas encore connectée.',
    offline: 'L’imprimante ne répond plus. Suivez les commandes sur cet écran, et vérifiez qu’elle est allumée et reliée au réseau.',
    paper: 'Plus de papier dans l’imprimante. Les tickets en attente sortiront ensuite tout seuls.',
    cover: 'Le capot de l’imprimante est ouvert.',
    error: 'L’imprimante signale un problème. Suivez les commandes sur cet écran.',
  },
}

/** Impression automatique du bon de cuisine, depuis l'ordinateur relié à l'imprimante. */
export const staffPrint = {
  off: 'Impression auto',
  on: 'Impression auto activée',
  title: 'Impression automatique',
  text: 'Un bon sort à chaque nouvelle commande, sur l’imprimante de cet appareil. À activer sur un seul appareil.',
  setupTitle: 'Sur le PC de l’imprimante',
  steps: [
    'Dans Windows, choisir l’imprimante à tickets comme imprimante par défaut.',
    'Copier la ligne ci-dessous.',
    'Appuyer sur Windows + R, coller, puis Entrée.',
    'Dans la fenêtre qui s’ouvre, se connecter et activer l’impression ici.',
  ],
  copy: 'Copier la ligne',
  copied: 'Ligne copiée',
  shortcut: 'Pour les jours suivants : clic droit sur le bureau, Nouveau, Raccourci, et coller la même ligne. Sans elle, une fenêtre d’impression s’ouvre à chaque commande.',
  elsewhere: 'Ouvrez cette fenêtre sur le PC relié à l’imprimante : la marche à suivre s’y affiche.',
  switch: 'Imprimer les nouvelles commandes sur cet appareil',
  test: 'Imprimer un essai',
  reprint: 'Imprimer le bon',
  testTitle: 'Essai d’impression',
  testBody: 'Les prochaines commandes sortiront ici.',
  copyMark: 'COPIE',
  order: (n: number) => `À emporter n° ${n}`,
  total: 'Total',
  legal: 'À régler au retrait. Bon de commande, pas un ticket de caisse.',
}

/** Back-office : cadre commun, accueil et historique. */
export const staffHome = {
  title: 'Accueil',
  brand: hero.title,
  test: testServer ? 'Test' : 'Démo',
  testText: testServer ? 'Version de test : données d’essai.' : 'Démonstration : données fictives, gardées dans ce navigateur. Pas de mot de passe.',
  toAccept: 'À accepter',
  ordersToday: 'Commandes du jour',
  bookingsToday: 'Réservations du jour',
  allAccepted: 'Tout est accepté',
  siteBooking: 'Réserver, côté client',
  siteOrder: 'Commander, côté client',
  acceptNow: 'Ouvrir les commandes',
  current: 'Commandes en cours',
  noCurrent: 'Aucune commande en cours.',
  next: 'Prochaines arrivées',
  noNext: 'Plus personne d’attendu aujourd’hui.',
  seeAll: 'Tout voir',
  activity: 'Activité',
  period: 'Période',
  periods: { 7: '7 jours', 30: '30 jours', 91: '3 mois' },
  metrics: { revenue: 'Chiffre d’affaires', orders: 'Commandes', reservations: 'Réservations', covers: 'Couverts' },
  revenueNote: 'Chiffre d’affaires des commandes à emporter seulement, hors annulées. Les repas en salle n’y sont pas.',
  compared: { 7: 'Comparée aux 7 jours d’avant', 30: 'Comparée aux 30 jours d’avant', 91: 'Comparée aux 3 mois d’avant' },
  noBefore: 'Rien à comparer avant',
  basket: 'Panier moyen',
  noshow: 'Tables pas venues',
  cancelled: 'Commandes annulées',
  table: 'Voir les chiffres en tableau',
  day: 'Jour',
  week: 'Semaine du',
  noData: 'Rien sur cette période.',
  inMinutes: (n: number) => (n === 0 ? 'Maintenant' : `Dans ${n} min`),
  late: (n: number) => `En retard de ${n} min`,
}
export const staffHistory = {
  title: 'Historique',
  kinds: { orders: 'Commandes', reservations: 'Réservations' },
  search: { orders: 'Nom, téléphone ou n°', reservations: 'Nom ou téléphone' },
  allStatuses: 'Tous les statuts',
  date: 'Date',
  number: 'N°',
  dishes: 'Plats',
  total: 'Total',
  none: 'Aucun résultat.',
  clear: 'Effacer les filtres',
  range: (from: number, to: number, total: number) => `${from}–${to} sur ${total}`,
  prev: 'Précédent',
  next: 'Suivant',
  details: 'Détail de la commande',
}
/** Répertoire client du back-office. */
export const staffClients = {
  title: 'Clients',
  search: 'Nom, téléphone ou e-mail',
  sort: 'Trier',
  sorts: { recent: 'Récents', loyal: 'Habitués', name: 'De A à Z' },
  name: 'Client',
  contact: 'Téléphone',
  orders: 'Commandes',
  bookings: 'Réservations',
  spent: 'Total à emporter',
  last: 'Dernier passage',
  next: (date: string) => `Attendu ${date}`,
  noshow: (n: number) => (n > 1 ? `${n} absences` : '1 absence'),
  open: 'Ouvrir la fiche',
  sheet: 'Commandes, réservations et tickets de ce client.',
  visits: 'Commandes et réservations',
  noVisit: 'Pas encore de commande ni de réservation.',
  recentOnly: 'Seules les plus récentes sont affichées.',
  remove: 'Retirer les informations importées',
  removed: 'Informations importées retirées',
  exporting: 'Exporter',
  excel: 'Excel (.xlsx)',
  csv: 'CSV',
  file: 'clients-hirondelle',
  /** En-têtes du fichier exporté ; les quatre premiers sont relus à l'import. */
  columns: ['Nom', 'Téléphone', 'E-mail', 'Note', 'Commandes', 'Réservations', 'Absences', 'Total à emporter (€)', 'Dernier passage'],
  order: (n: number) => (n ? `À emporter n° ${n}` : 'À emporter'),
  table: (n: number) => `Table de ${n}`,
  note: 'Une réservation sans téléphone ni e-mail n’a pas de fiche : elle reste dans l’historique.',
}
/** Import d'un fichier de clients. */
export const clientImport = {
  open: 'Importer',
  title: 'Importer des clients',
  text: 'Un fichier Excel (.xlsx) ou CSV, une ligne par client. Il faut un téléphone ou un e-mail pour reconnaître chacun.',
  choose: 'Choisir un fichier',
  drop: 'ou le déposer ici',
  reading: 'Lecture du fichier…',
  other: 'Changer de fichier',
  columns: 'Colonnes du fichier',
  columnsText: 'Vérifiez à quoi correspond chaque information.',
  none: 'Aucune',
  fields: { name: 'Nom', first: 'Prénom', phone: 'Téléphone', email: 'E-mail', note: 'Note' },
  preview: 'Aperçu',
  added: (n: number) => (n > 1 ? `${n} nouveaux` : `${n} nouveau`),
  known: (n: number) => (n > 1 ? `${n} déjà connus, complétés` : `${n} déjà connu, complété`),
  skipped: (n: number) => (n > 1 ? `${n} lignes ignorées` : `${n} ligne ignorée`),
  skippedText: (lines: string) => `Ni téléphone ni e-mail lisible : ${lines}.`,
  line: (n: number) => `ligne ${n}`,
  submit: (n: number) => (n > 1 ? `Importer ${n} clients` : `Importer ${n} client`),
  progress: (done: number, total: number) => `${done} sur ${total} enregistrés`,
  done: 'Import terminé',
  undo: (n: number) => (n > 1 ? `Retirer les ${n} nouveaux` : 'Retirer le nouveau'),
  undone: 'Nouveaux clients retirés',
  close: 'Terminer',
  errors: {
    type: 'Ce fichier n’est ni un .xlsx ni un .csv. Un ancien .xls s’enregistre en .xlsx depuis Excel.',
    unreadable: 'Ce fichier ne se lit pas. Enregistrez-le à nouveau depuis Excel, puis réessayez.',
    empty: 'Aucune ligne trouvée dans ce fichier.',
    size: 'Fichier trop grand : 10 000 lignes et 5 Mo au maximum.',
  },
}
/** Ticket remis au client. */
export const receipt = {
  action: 'Ticket client',
  text: 'Choisissez ce que le client emporte.',
  create: 'Nouvelle fiche repas',
  back: 'Clients',
  pick: 'Chercher un client ou taper un nom',
  known: 'Clients du répertoire',
  date: 'Date du repas',
  dishes: 'Plats',
  dishPick: 'Chercher un plat',
  noDish: 'Aucun plat à ce nom.',
  other: 'Autre chose',
  otherHint: 'Boisson, plat du jour',
  otherName: 'Nom',
  setPrice: 'Prix à saisir',
  add: (name: string) => `Ajouter : ${name}`,
  empty: 'Touchez les plats pour les ajouter.',
  see: 'Voir la fiche',
  less: 'Un de moins',
  more: 'Un de plus',
  unit: 'Prix (€)',
  drop: 'Retirer',
  servedTitle: 'Détail des plats',
  kind: 'Contenu du ticket',
  kinds: { dishes: 'Plats', meal: 'Note de repas', both: 'Les deux' },
  name: 'Au nom de',
  meals: 'Nombre de repas',
  amount: 'Montant payé (€)',
  amountHint: 'Recopiez le total de la caisse.',
  print: 'Imprimer',
  preview: 'Aperçu',
  test: 'ESSAI',
  dishesTitle: 'Votre commande',
  mealTitle: 'Note de repas',
  number: (n: number) => `Commande n° ${n}`,
  takeaway: 'À emporter',
  dineIn: 'Sur place',
  total: 'Total TTC',
  legal: 'Ne remplace pas le ticket de caisse.',
}
