import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { hero, nav, primaryAction } from '../data/content'

const linkClass =
  'group relative inline-flex h-11 items-center px-2 font-caps text-base font-semibold tracking-[0.01em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current max-[379px]:px-1 md:px-3 md:text-lg'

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
 * Sur les fonds bleu nuit (Carte Secrète ouverte, footer), il bascule en bleu nuit / texte papier.
 * Mobile : barre d'action au pouce une fois le hero passé, masquée sur le footer (qui porte déjà les actions).
 */
export function Nav({ secretOpen, onOpenMenu }: { secretOpen: boolean; onOpenMenu: () => void }) {
  const headerRef = useRef<HTMLElement>(null)
  const [overSecret, setOverSecret] = useState(false)
  const [overFooter, setOverFooter] = useState(false)
  const [pastHero, setPastHero] = useState(false)

  useEffect(() => {
    // actif tant qu'une zone bleu nuit passe sous le header (bord bas du header comme ligne de déclenchement)
    const line = () => `${headerRef.current?.offsetHeight ?? 0}px`
    const watch = (trigger: string, set: (v: boolean) => void) =>
      ScrollTrigger.create({ trigger, start: () => `top ${line()}`, end: () => `bottom ${line()}`, onToggle: (self) => set(self.isActive) })
    const triggers = [
      watch('#carte-secrete', setOverSecret),
      watch('#reserver', setOverFooter),
      ScrollTrigger.create({ trigger: '#accueil', start: 'bottom 60%', end: 'max', onToggle: (self) => setPastHero(self.isActive) }),
    ]
    return () => triggers.forEach((st) => st.kill())
  }, [])

  // sur le footer : le cobalt de la façade ; sur la Carte Secrète ouverte : le bleu de l'ombre
  const tone = overFooter ? 'border-paper/15 bg-cobalt/95 text-paper' : secretOpen && overSecret ? 'border-paper/10 bg-night/90 text-paper' : 'border-cobalt/10 bg-paper/85 text-cobalt'
  const showBar = pastHero && !overFooter

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-40 border-b backdrop-blur-sm transition-[background-color,border-color,color] duration-700 motion-reduce:transition-none ${tone}`}
      >
        <nav aria-label="Navigation principale" className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-4 max-[379px]:px-3 md:h-16 md:px-12">
          <a href="#" className="font-serif text-2xl leading-none whitespace-nowrap max-[379px]:text-lg md:text-[1.6rem]">
            {hero.title}
          </a>
          <div className="flex items-center md:gap-3">
            <button type="button" onClick={onOpenMenu} className={`${linkClass} cursor-pointer`}>
              <span className="max-[419px]:hidden">La&nbsp;</span>Carte
              <Underline />
            </button>
            <a href={nav.accessHref} className={linkClass}>
              {/* « Horaires & » tombe sur les très petits écrans : l'ancre reste la même */}
              <span className="max-[479px]:hidden">Horaires&nbsp;&amp;&nbsp;</span>Accès
              <Underline />
            </a>
            {primaryAction.external ? null : (
              <a href={primaryAction.href} className={linkClass}>
                {primaryAction.label}
                <Underline />
              </a>
            )}
          </div>
        </nav>
      </header>

      <nav
        aria-label="Actions rapides"
        className={`fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-cobalt/15 bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm transition-[translate,visibility] duration-500 ease-out motion-reduce:transition-none md:hidden ${
          showBar ? 'visible translate-y-0' : 'invisible translate-y-full'
        }`}
      >
        <button type="button" onClick={onOpenMenu} className="h-14 cursor-pointer font-caps text-lg font-semibold tracking-[0.01em] text-cobalt">
          {nav.menuLabel}
        </button>
        <a
          href={primaryAction.href}
          {...(primaryAction.external ? externalProps : {})}
          className="inline-flex h-14 items-center justify-center gap-2 bg-cobalt font-caps text-lg font-semibold tracking-[0.01em] text-paper"
        >
          {primaryAction.label}
          {primaryAction.external && <span className="sr-only"> (itinéraire, nouvel onglet)</span>}
        </a>
      </nav>
    </>
  )
}
