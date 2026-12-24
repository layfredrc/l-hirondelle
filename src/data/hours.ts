// Données partagées par le site et le serveur de réservation (api/) : aucun import, rien de propre au navigateur.
export const hours = [
  { days: 'Mardi – Dimanche', slots: ['12h00 – 14h30', '19h00 – 22h30'] },
  { days: 'Lundi', slots: ['Fermé'] },
]

// Hypothèses de démo, modifiables dans la page de gestion. TODO(client) : capacité réelle, durée d'un repas, dernière arrivée.
export const bookingDefaults = { seats: 24, duration: 90, lastArrival: 45, maxParty: 8, notice: 30 }

// Commande à emporter, hypothèses de démo. TODO(client) : temps de préparation, commandes par quart d'heure, montant minimum.
export const orderDefaults = { prep: 30, perSlot: 4, minimum: 0 }

/** Coordonnées de la maison, pour le site et les e-mails. */
export const restaurant = {
  phone: { display: '05 56 44 37 34', tel: '+33556443734' },
  street: '43 Quai Richelieu',
  city: '33000 Bordeaux',
  mapsHref: "https://www.google.com/maps/search/?api=1&query=L'Hirondelle%2C+43+Quai+Richelieu%2C+33000+Bordeaux",
}
