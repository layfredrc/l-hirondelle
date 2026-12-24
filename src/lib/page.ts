/** Les pages du site : l'accueil (index.html) et la carte (carte/index.html), « À propos » (a-propos/index.html), la réservation (reservation/index.html, démo) et la commande à emporter (commander/index.html, démo). */
export type Page = 'home' | 'carte' | 'a-propos' | 'reservation' | 'commander'

/** Ancre d'une section de l'accueil, préfixée quand on la vise depuis une autre page. */
export const sectionHref = (page: Page, hash: string) => (page === 'home' ? hash : `/${hash}`)
