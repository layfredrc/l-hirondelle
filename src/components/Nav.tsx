import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { about, bookingHref, hero, nav, onlineOrder, order, orderHref, primaryAction } from '../data/content'
import type { Page } from '../lib/page'
import { NavOverlay } from './NavOverlay'

const linkClass =
  'group relative inline-flex h-11 items-center px-2 text-sm uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current md:px-3 md:text-base'

/** Les deux actions du header desktop, même gabarit : « Réserver » en aplat cobalt, « À emporter » au trait. Au survol, chacune s'inverse. */
const actionClass =
  'inline-flex h-11 items-center gap-2 border border-cobalt px-2.5 text-sm uppercase tracking-[0.06em] whitespace-nowrap transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt motion-reduce:transition-none lg:px-5 lg:text-base'

function Underline() {
  return (
    <span
      aria-hidden="true"
      className="absolute inset-x-2 bottom-2 h-px origin-right scale-x-0 bg-current transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100 md:inset-x-3"
    />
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
 * et La carte (page /carte/) à gauche, nom au centre ; à droite, les actions en boutons : À emporter (si la commande en ligne existe) et Réserver (tel: ou en ligne). Mobile : nom à gauche, burger à droite.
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

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,color] duration-700 motion-reduce:transition-none ${tone}`}
      >
        <nav aria-label={nav.navigationLabel} className="mx-auto grid h-14 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 md:h-16 md:px-10">
          {/* desktop : burger et carte à gauche, le côté droit reste aux deux actions */}
          <div className="col-start-3 row-start-1 flex items-center justify-self-end md:col-start-1 md:gap-1 md:justify-self-start lg:gap-3">
            <button
              type="button"
              onClick={openNav}
              aria-label={nav.openLabel}
              aria-haspopup="dialog"
              aria-expanded={navOpen}
              className="-mr-0.5 grid size-11 cursor-pointer place-items-center focus-visible:outline-2 focus-visible:outline-current md:mr-0 md:-ml-1.5 duration-200 ease-[ease] hover:text-cobalt motion-safe:hover:transition-colors"
            >
              {/* trois traits à la main, comme les dessins du site */}
              <svg viewBox="0 0 32 32" className="size-6 md:size-8" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
                <path d="M1 4.6c8-1 19 .6 30-.6M1 16c11 .9 20-.8 30 .2M1 27.2c9 .8 21-.7 30 .6" />
              </svg>
            </button>
            <a href={nav.menuHref} aria-current={onMenuPage ? 'page' : undefined} className={`${linkClass} max-md:hidden`}>
              {nav.menuLabel}
              <span aria-hidden="true" className="ml-2">→</span>
              <Underline />
            </a>
          </div>
          {/* le nom au centre, souligné d'un trait comme une signature de carte */}
          <a href={onHome ? '#' : '/'} className="col-start-1 row-start-1 justify-self-start border-b-2 border-current pb-0.5 font-display text-lg font-light tracking-[0.32em] whitespace-nowrap uppercase md:col-start-2 md:justify-self-center md:text-xl">
            {hero.title}
          </a>
          <div className="col-start-3 row-start-1 flex items-center gap-2 justify-self-end max-md:hidden lg:gap-3">
            {onlineOrder && (
              <a
                href={orderHref}
                aria-current={page === 'commander' ? 'page' : undefined}
                className={`${actionClass} text-cobalt hover:bg-cobalt hover:text-paper`}
              >
                {order.title}
              </a>
            )}
            <a
              href={primaryAction.href}
              {...(primaryAction.external ? externalProps : {})}
              aria-current={page === 'reservation' ? 'page' : undefined}
              className={`${actionClass} bg-cobalt text-paper hover:bg-paper hover:text-cobalt`}
            >
              {primaryAction.external ? 'Venir' : primaryAction.label}
              <span aria-hidden="true" className="max-lg:hidden">→</span>
              {primaryAction.external && <span className="sr-only"> (itinéraire, nouvel onglet)</span>}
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
