import { locale, type Locale } from './locale'

/** Les pages du site : l'accueil (index.html) et la carte (carte/index.html), « À propos » (a-propos/index.html). Chacune existe en chinois sous /zh/. */
export type Page = 'home' | 'carte' | 'a-propos'

const paths: Record<Page, string> = { home: '/', carte: '/carte/', 'a-propos': '/a-propos/' }

/** Adresse d'une page dans une langue (celle en cours par défaut). */
export const pageHref = (page: Page, lang: Locale = locale) => (lang === 'zh' ? `/zh${paths[page]}` : paths[page])

/** Ancre d'une section de l'accueil, préfixée quand on la vise depuis une autre page. */
export const sectionHref = (page: Page, hash: string) => (page === 'home' ? hash : `${pageHref('home')}${hash}`)
