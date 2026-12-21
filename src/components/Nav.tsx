import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { hero, nav, primaryAction } from '../data/content'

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

/** Lien externe (itinéraire) : nouvel onglet annoncé. */
const externalProps = { target: '_blank', rel: 'noopener noreferrer' } as const

/**
 * Header permanent (visible dès la première image, même pendant l'intro) : La Carte (modale),
 * Horaires & Accès (ancre), Réserver (tel:) dès qu'un numéro existe.
 * Sur la Carte Secrète ouverte, il bascule en bleu nuit / texte papier.
 * Mobile : barre d'action au pouce une fois le hero passé, masquée sur le footer (qui porte déjà les actions).
 */
export function Nav({ secretOpen, onOpenMenu }: { secretOpen: boolean; onOpenMenu: () => void }) {
  const headerRef = useRef<HTMLElement>(null)
  const [overSecret, setOverSecret] = useState(false)
  const [overFooter, setOverFooter] = useState(false)
  const [overHero, setOverHero] = useState(false)
  const [pastHero, setPastHero] = useState(false)

  useEffect(() => {
    // actif tant qu'une zone bleu nuit passe sous le header (bord bas du header comme ligne de déclenchement)
    const line = () => `${headerRef.current?.offsetHeight ?? 0}px`
    const watch = (trigger: string, set: (v: boolean) => void) =>
      ScrollTrigger.create({ trigger, start: () => `top ${line()}`, end: () => `bottom ${line()}`, onToggle: (self) => set(self.isActive) })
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
  }, [])

  // transparent sur le hero (comme Fleur), papier ensuite ; sur la Carte Secrète ouverte, le bleu nuit
  const tone = secretOpen && overSecret ? 'bg-night text-paper' : overHero ? 'bg-transparent text-ink' : 'bg-paper text-ink'
  const showBar = pastHero && !overFooter

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,color] duration-700 motion-reduce:transition-none ${tone}`}
      >
        <nav aria-label="Navigation principale" className="mx-auto grid h-14 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 md:h-16 md:px-10">
          <div className="flex items-center max-md:hidden">
            <a href="#maison" className={linkClass}>
              La maison
              <Underline />
            </a>
            <a href={nav.accessHref} className={linkClass}>
              Horaires&nbsp;&amp;&nbsp;accès
              <Underline />
            </a>
          </div>
          {/* le nom au centre, souligné d'un trait comme une signature de carte */}
          <a href="#" className="col-start-1 justify-self-start border-b-2 border-current pb-0.5 font-display text-lg font-light tracking-[0.32em] whitespace-nowrap uppercase md:col-start-2 md:justify-self-center md:text-xl">
            {hero.title}
          </a>
          <div className="col-start-3 flex items-center justify-self-end">
            <button type="button" onClick={onOpenMenu} className={`${linkClass} cursor-pointer`}>
              {nav.menuLabel}
              <span aria-hidden="true" className="ml-2">→</span>
              <Underline />
            </button>
            <a
              href={primaryAction.href}
              {...(primaryAction.external ? externalProps : {})}
              className={`${linkClass} max-md:hidden`}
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
    </>
  )
}
