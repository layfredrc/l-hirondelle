import { restaurant } from './hours.ts'

/**
 * Textes des e-mails (docs/emails.md). TODO(client) : provisoires, absents du copywriting d'origine ; à valider avant toute mise en ligne.
 * `TEST` : comme le bandeau des pages, chaque e-mail dit que c'est un essai. À passer à false le jour de l'ouverture.
 */
export const TEST = true
export const KINDS = ['booked', 'changed', 'cancelled', 'reminder', 'ordered', 'ready', 'order-cancelled', 'house-booked', 'house-ordered'] as const
export type Kind = (typeof KINDS)[number]

const call = 'Un empêchement ? Appelez-nous.'
export const emails = {
  from: 'L’Hirondelle',
  testSubject: 'Essai · ',
  testBooking: 'Version de test : cette réservation ne compte pas.',
  testOrder: 'Version de test : cette commande ne sera pas préparée.',
  guests: (n: number) => (n > 1 ? `${n} personnes` : '1 personne'),
  number: (n: number) => `Commande n° ${n}`,
  total: 'Total',
  directions: 'Itinéraire',
  why: `Vous recevez ce message parce que cette adresse a été donnée pour une réservation ou une commande à L’Hirondelle, ${restaurant.street}, ${restaurant.city}. Ce n’est pas vous ? Ignorez-le.`,
  /** `subject` reçoit « vendredi 25 décembre à 20h00 » ; `number` : le numéro de commande. */
  client: {
    booked: { subject: (when: string) => `Réservation confirmée, ${when}`, title: 'C’est réservé', text: call },
    changed: { subject: (when: string) => `Votre réservation mise à jour, ${when}`, title: 'Réservation à jour', text: `Voici votre réservation telle que nous l’avons notée. ${call}` },
    cancelled: { subject: (when: string) => `Réservation annulée, ${when}`, title: 'Réservation annulée', text: 'Cette réservation est annulée. Une question ? Appelez-nous.' },
    reminder: { subject: (when: string) => `À demain, ${when}`, title: 'À demain', text: call },
    ordered: { subject: (when: string) => `Commande reçue, retrait ${when}`, title: 'C’est commandé', text: 'À régler au restaurant, au retrait. Un problème ? Appelez-nous.' },
    ready: { subject: () => 'Votre commande est prête', title: 'C’est prêt', text: 'Votre commande vous attend. À régler au restaurant.' },
    'order-cancelled': { subject: () => 'Commande annulée', title: 'Commande annulée', text: 'Le restaurant a annulé cette commande. Une question ? Appelez-nous.' },
  },
  house: {
    booked: { subject: (when: string, detail: string) => `Nouvelle réservation, ${when}, ${detail}`, title: 'Nouvelle réservation' },
    ordered: { subject: (when: string, detail: string) => `Nouvelle commande, ${when}, ${detail}`, title: 'Nouvelle commande' },
  },
}
