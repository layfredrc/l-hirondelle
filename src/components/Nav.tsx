import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { about, bookingHref, hero, nav, onlineOrder, orderHref, primaryAction } from '../data/content'
import type { Page } from '../lib/page'
import { NavOverlay } from './NavOverlay'

/** Lien du header, comme Fleur : du texte et une flèche, ni cadre ni fond ; au survol, le texte passe en gras (même chasse, rien ne bouge). */
const linkClass =
  'group inline-flex h-11 items-center gap-1.5 text-sm uppercase whitespace-nowrap hover:font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current min-[1400px]:gap-2 min-[1400px]:text-base min-[1400px]:tracking-[0.08em]'

/**
 * Flèche au pinceau, à nous : barbe fine en haut, pleine en bas, et la queue fourchue de l'hirondelle. Une forme pleine, pas un trait :
 * c'est l'écart entre pleins et déliés qui lui donne son caractère. Elle se retourne au survol (Fleur, E12).
 * Sur petite tablette, les trois liens ne lui laissent pas la place.
 */
function Arrow() {
  return (
    <svg
      viewBox="0 0 48 34"
      className={`w-5 shrink-0 transition-transform duration-200 group-hover:rotate-180 motion-reduce:transition-none min-[1400px]:w-[26px] ${onlineOrder ? 'max-[860px]:hidden' : ''}`}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M26.2 1.6c.9-.9 2.4-.7 3.3.4 3.9 5.3 9.3 9.6 17.3 12.9l.6 3C40.5 20.8 35.2 25.5 31 32.3l-2 .5-5.4-5 .7-2.1c3-3.3 6.4-5.9 10.3-7.9C23.8 16.9 14 17.7 6.4 20.3l-5.6.4 3.3-2.5-1.9-1.9C12.7 13.5 23.7 12.7 34.4 13.3 30.7 10 28 6.6 26 3.2Z" />
    </svg>
  )
}

/** Lien externe (itinéraire) : nouvel onglet annoncé. */
const externalProps = { target: '_blank', rel: 'noopener noreferrer' } as const

/** « Jusqu'en bas » : une position hors d'atteinte. `end: 'max'` s'arrêtait à la fin du déclencheur (barre d'action jamais affichée) et se désactivait à la butée. */
const PAGE_END = 1e6

/**
 * Section du menu plein écran que le visiteur est en train de lire, sinon aucune : celle qui passe à 40 % de l'écran
 * (200 px au moins, sous l'arrivée des ancres). En bas de page, c'est l'accès : le footer ne remonte pas jusqu'à cette ligne.
 */
function currentSection(): string | null {
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) return nav.accessHref
  const line = Math.max(window.innerHeight * 0.4, 200)
  const link = nav.overlayLinks.find(({ href }) => {
    if (!href.startsWith('#')) return false // une page, pas une section
    const box = document.querySelector(href)?.getBoundingClientRect()
    return box && box.top <= line && box.bottom > line
  })
  return link?.href ?? null
}

/**
 * Header permanent (visible dès la première image, même pendant l'intro), comme Fleur : burger (menu plein écran)
 * à gauche, nom au centre, La carte (page /carte/), Click & Collect (si la commande en ligne existe) et Réserver (tel: ou en ligne) à droite. Mobile : nom à gauche, burger à droite.
 * Mobile : barre d'action au pouce une fois le hero passé, masquée de Réserver jusqu'en bas (la page porte déjà les actions).
 * Sur /carte/ et /a-propos/ : gris de la page, ancres vers l'accueil, barre d'action dès le haut ; sur /carte/, réduite à « Réserver » (la carte est déjà ouverte).
 */
export function Nav({ page }: { page: Page }) {
  const onMenuPage = page === 'carte'
  const onHome = page === 'home'
  const headerRef = useRef<HTMLElement>(null)
  const [overFooter, setOverFooter] = useState(false)
  const [overHero, setOverHero] = useState(false)
  const [pastHero, setPastHero] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const [current, setCurrent] = useState<string | null>(null)

  const openNav = () => {
    setCurrent(onHome ? currentSection() : { carte: nav.menuHref, 'a-propos': about.href, reservation: bookingHref, commander: orderHref }[page])
    setNavOpen(true)
  }

  useEffect(() => {
    if (!onHome) {
      const footer = ScrollTrigger.create({ trigger: 'footer', start: 'top 60%', end: PAGE_END, onToggle: (self) => setOverFooter(self.isActive) })
      return () => footer.kill()
    }
    // actif tant que la devanture passe sous le header (bord bas du header comme ligne de déclenchement)
    const line = () => `${headerRef.current?.offsetHeight ?? 0}px`
    const heroZone = ScrollTrigger.create({ trigger: '#accueil > div', start: 'top bottom', end: () => `bottom ${line()}`, onToggle: (self) => setOverHero(self.isActive) })
    setOverHero(heroZone.isActive) // onToggle ne part qu'au changement : état initial lu ici (chargement en milieu de page)
    const triggers = [
      // de « Réserver » jusqu'en bas : la page porte déjà les actions
      ScrollTrigger.create({ trigger: '#reserver', start: 'top 60%', end: PAGE_END, onToggle: (self) => setOverFooter(self.isActive) }),
      // zone devanture seulement : le bandeau bleu en bas du hero reçoit déjà le header papier
      heroZone,
      ScrollTrigger.create({ trigger: '#accueil', start: 'bottom 60%', end: PAGE_END, onToggle: (self) => setPastHero(self.isActive) }),
    ]
    return () => triggers.forEach((st) => st.kill())
  }, [onHome])

  // transparent sur le hero (comme Fleur), papier ensuite
  const tone = onHome && overHero ? 'bg-transparent text-ink' : 'bg-paper text-ink'
  // la réservation et la commande portent déjà leur action
  const showBar = page !== 'reservation' && page !== 'commander' && (!onHome || pastHero) && !overFooter

  const menuLink = (className = '') => (
    <a href={nav.menuHref} aria-current={onMenuPage ? 'page' : undefined} className={`${linkClass} ${className}`}>
      {nav.menuLabel}
      <Arrow />
    </a>
  )

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,color] duration-700 motion-reduce:transition-none ${tone}`}
      >
        <nav aria-label={nav.navigationLabel} className="mx-auto grid h-14 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 md:h-16 md:px-10">
          <button
            type="button"
            onClick={openNav}
            aria-label={nav.openLabel}
            aria-haspopup="dialog"
            aria-expanded={navOpen}
            className="col-start-3 row-start-1 -mr-0.5 grid size-11 cursor-pointer place-items-center justify-self-end focus-visible:outline-2 focus-visible:outline-current md:col-start-1 md:mr-0 md:-ml-1.5 md:justify-self-start duration-200 ease-[ease] hover:text-cobalt motion-safe:hover:transition-colors"
          >
            {/* trois traits à la main, comme les dessins du site */}
            <svg viewBox="0 0 32 32" className="size-6 md:size-8" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
              <path d="M1 4.6c8-1 19 .6 30-.6M1 16c11 .9 20-.8 30 .2M1 27.2c9 .8 21-.7 30 .6" />
            </svg>
          </button>
          {/* tablette : trois liens ne tiennent pas à droite du nom, la carte rejoint le burger */}
          {onlineOrder && <div className="col-start-1 row-start-1 ml-14 justify-self-start max-md:hidden xl:hidden">{menuLink()}</div>}
          {/* le nom au centre, souligné d'un trait comme une signature de carte */}
          <a href={onHome ? '#' : '/'} className="col-start-1 row-start-1 justify-self-start border-b-2 border-current pb-0.5 font-display text-lg font-light tracking-[0.32em] whitespace-nowrap uppercase md:col-start-2 md:justify-self-center md:text-xl">
            {hero.title}
          </a>
          <div className="col-start-3 row-start-1 flex items-center gap-4 justify-self-end max-md:hidden min-[1400px]:gap-7">
            {menuLink(onlineOrder ? 'max-xl:hidden' : '')}
            {onlineOrder && (
              <a href={orderHref} aria-current={page === 'commander' ? 'page' : undefined} className={linkClass}>
                {nav.orderLabel}
                <Arrow />
              </a>
            )}
            <a
              href={primaryAction.href}
              {...(primaryAction.external ? externalProps : {})}
              aria-current={page === 'reservation' ? 'page' : undefined}
              className={linkClass}
            >
              {primaryAction.external ? 'Venir' : primaryAction.label}
              {primaryAction.external && <span className="sr-only"> (itinéraire, nouvel onglet)</span>}
              <Arrow />
            </a>
          </div>
        </nav>
      </header>

      <nav
        aria-label="Actions rapides"
        className={`fixed inset-x-0 bottom-0 z-40 grid auto-cols-fr grid-flow-col border-t border-ink/15 bg-paper pb-[env(safe-area-inset-bottom)] transition-[translate,visibility] duration-500 ease-out motion-reduce:transition-none md:hidden ${
          showBar ? 'visible translate-y-0' : 'invisible translate-y-full'
        }`}
      >
        {!onMenuPage && (
          <a href={nav.menuHref} className="inline-flex h-14 items-center justify-center text-base uppercase tracking-[0.08em] text-ink">
            {nav.menuLabel}
          </a>
        )}
        <a
          href={primaryAction.href}
          {...(primaryAction.external ? externalProps : {})}
          className="inline-flex h-14 items-center justify-center gap-2 bg-cobalt text-base uppercase tracking-[0.08em] text-paper"
        >
          {primaryAction.label}
          {primaryAction.external && <span className="sr-only"> (itinéraire, nouvel onglet)</span>}
        </a>
      </nav>

      <NavOverlay page={page} open={navOpen} current={current} onClose={() => setNavOpen(false)} />
    </>
  )
}
