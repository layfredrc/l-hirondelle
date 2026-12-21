/** Les pages du site : l'accueil (index.html) et la carte (carte/index.html). */
export type Page = 'home' | 'carte'

/** Ancre d'une section de l'accueil, préfixée quand on la vise depuis une autre page. */
export const sectionHref = (page: Page, hash: string) => (page === 'home' ? hash : `/${hash}`)
