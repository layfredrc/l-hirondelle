import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { about, hero, nav, primaryAction } from '../data/content'
import { NavOverlay } from './NavOverlay'

const linkClass =
  'group relative inline-flex h-11 items-center px-2 text-sm uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current md:px-3 md:text-base'

function Underline() {
  return (
    <span
      aria-hidden="true"
      className="absolute inset-x-2 bottom-2 h-px origin-right scale-x-0 bg-current transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100 md:inset-x-3"
    />
  )
}

/** Pages du site : l'accueil porte les sections, « À propos » renvoie vers elles par /#ancre. */
export type Page = 'accueil' | 'a-propos'

/** Lien externe (itinéraire) : nouvel onglet annoncé. */
const externalProps = { target: '_blank', rel: 'noopener noreferrer' } as const

/**
 * Section du menu plein écran que le visiteur est en train de lire, sinon aucune : celle qui passe à 40 % de l'écran
 * (200 px au moins, sous l'arrivée des ancres). En bas de page, c'est l'accès : le footer ne remonte pas jusqu'à cette ligne.
 */
function currentSection(): string | null {
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) return nav.accessHref
  const line = Math.max(window.innerHeight * 0.4, 200)
  const link = nav.overlayLinks.find(({ href }) => {
    if (!href.startsWith('#')) return false
    const box = document.querySelector(href)?.getBoundingClientRect()
    return box && box.top <= line && box.bottom > line
  })
  return link?.href ?? null
}

/**
 * Header permanent (visible dès la première image, même pendant l'intro), comme Fleur : burger (menu plein écran)
 * à gauche, nom au centre, La carte (modale) et Réserver (tel:) à droite. Mobile : nom à gauche, burger à droite.
 * Sur la Carte Secrète ouverte, il bascule en bleu nuit / texte papier.
 * Mobile : barre d'action au pouce une fois le hero passé, masquée de Réserver jusqu'en bas (la page porte déjà les actions).
 * Sur « À propos » : fond gris de la page (papier sur le footer), ancres vers l'accueil, barre mobile dès le haut.
 */
export function Nav({ page = 'accueil', secretOpen = false, onOpenMenu }: { page?: Page; secretOpen?: boolean; onOpenMenu: () => void }) {
  const isAbout = page === 'a-propos'
  const headerRef = useRef<HTMLElement>(null)
  const [overSecret, setOverSecret] = useState(false)
  const [overFooter, setOverFooter] = useState(false)
  const [overHero, setOverHero] = useState(false)
  const [pastHero, setPastHero] = useState(false)
  const [onPaper, setOnPaper] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const [current, setCurrent] = useState<string | null>(null)

  const openNav = () => {
    setCurrent(isAbout ? about.href : currentSection())
    setNavOpen(true)
  }

  useEffect(() => {
    // actif tant qu'une zone bleu nuit passe sous le header (bord bas du header comme ligne de déclenchement)
    const line = () => `${headerRef.current?.offsetHeight ?? 0}px`
    const watch = (trigger: string, set: (v: boolean) => void) =>
      ScrollTrigger.create({ trigger, start: () => `top ${line()}`, end: () => `bottom ${line()}`, onToggle: (self) => set(self.isActive) })
    if (isAbout) {
      const zones = [
        watch('footer', setOnPaper),
        // progress et non isActive : tout en bas (progress = 1) un ScrollTrigger n'est plus actif, la barre reviendrait sur la dernière ligne
        ScrollTrigger.create({ trigger: 'footer', start: 'top 60%', end: 'max', onUpdate: (self) => setOverFooter(self.progress > 0) }),
      ]
      return () => zones.forEach((st) => st.kill())
    }
    const heroZone = ScrollTrigger.create({ trigger: '#accueil > div', start: 'top bottom', end: () => `bottom ${line()}`, onToggle: (self) => setOverHero(self.isActive) })
    setOverHero(heroZone.isActive) // onToggle ne part qu'au changement : état initial lu ici (chargement en milieu de page)
    const triggers = [
      watch('#carte-secrete', setOverSecret),
      // de « Réserver » jusqu'en bas : la page porte déjà les actions
      ScrollTrigger.create({ trigger: '#reserver', start: 'top 60%', end: 'max', onToggle: (self) => setOverFooter(self.isActive) }),
      // zone devanture seulement : le bandeau bleu en bas du hero reçoit déjà le header papier
      heroZone,
      ScrollTrigger.create({ trigger: '#accueil', start: 'bottom 60%', end: 'max', onToggle: (self) => setPastHero(self.isActive) }),
    ]
    return () => triggers.forEach((st) => st.kill())
  }, [isAbout])

  // transparent sur le hero (comme Fleur), papier ensuite ; sur la Carte Secrète ouverte, le bleu nuit
  const onNight = secretOpen && overSecret
  const tone = onNight ? 'bg-night text-paper' : overHero ? 'bg-transparent text-ink' : isAbout && !onPaper ? 'bg-mist text-ink' : 'bg-paper text-ink'
  const showBar = (isAbout || pastHero) && !overFooter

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
            className={`col-start-3 row-start-1 -mr-0.5 grid size-11 cursor-pointer place-items-center justify-self-end focus-visible:outline-2 focus-visible:outline-current md:col-start-1 md:mr-0 md:-ml-1.5 md:justify-self-start ${onNight ? '' : 'duration-200 ease-[ease] hover:text-cobalt motion-safe:hover:transition-colors'}`}
          >
            {/* trois traits à la main, comme les dessins du site */}
            <svg viewBox="0 0 32 32" className="size-6 md:size-8" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
              <path d="M1 4.6c8-1 19 .6 30-.6M1 16c11 .9 20-.8 30 .2M1 27.2c9 .8 21-.7 30 .6" />
            </svg>
          </button>
          {/* le nom au centre, souligné d'un trait comme une signature de carte */}
          <a href={isAbout ? '/' : '#'} className="col-start-1 row-start-1 justify-self-start border-b-2 border-current pb-0.5 font-display text-lg font-light tracking-[0.32em] whitespace-nowrap uppercase md:col-start-2 md:justify-self-center md:text-xl">
            {hero.title}
          </a>
          <div className="col-start-3 row-start-1 flex items-center justify-self-end max-md:hidden">
            <button type="button" onClick={onOpenMenu} className={`${linkClass} cursor-pointer`}>
              {nav.menuLabel}
              <span aria-hidden="true" className="ml-2">→</span>
              <Underline />
            </button>
            <a
              href={primaryAction.href}
              {...(primaryAction.external ? externalProps : {})}
              className={linkClass}
            >
              {primaryAction.external ? 'Venir' : primaryAction.label}
              <span aria-hidden="true" className="ml-2">→</span>
              {primaryAction.external && <span className="sr-only"> (itinéraire, nouvel onglet)</span>}
              <Underline />
            </a>
          </div>
        </nav>
      </header>

      <nav
        aria-label="Actions rapides"
        className={`fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-ink/15 bg-paper pb-[env(safe-area-inset-bottom)] transition-[translate,visibility] duration-500 ease-out motion-reduce:transition-none md:hidden ${
          showBar ? 'visible translate-y-0' : 'invisible translate-y-full'
        }`}
      >
        <button type="button" onClick={onOpenMenu} className="h-14 cursor-pointer text-base uppercase tracking-[0.08em] text-ink">
          {nav.menuLabel}
        </button>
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
