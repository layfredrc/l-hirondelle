import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { hero, nav } from '../data/content'

const linkClass =
  'group relative inline-flex h-11 items-center px-2 font-caps text-base font-semibold tracking-[0.04em] max-[379px]:px-1 md:px-3 md:text-lg'

function Underline() {
  return (
    <span
      aria-hidden="true"
      className="absolute inset-x-2 bottom-2 h-px origin-right scale-x-0 bg-current transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100 group-focus-visible:origin-left group-focus-visible:scale-x-100 md:inset-x-3"
    />
  )
}

/**
 * Header permanent, barre pleine largeur : La Carte (modale), Accès (ancre plan), Réserver.
 * Sur la Carte Secrète ouverte (fond bleu nuit), il bascule en bleu nuit / texte papier.
 */
export function Nav({ secretOpen, onOpenMenu }: { secretOpen: boolean; onOpenMenu: () => void }) {
  const headerRef = useRef<HTMLElement>(null)
  const [overSecret, setOverSecret] = useState(false)

  useEffect(() => {
    // actif tant que la Carte Secrète passe sous le header (bord bas du header comme ligne de déclenchement)
    const line = () => `${headerRef.current?.offsetHeight ?? 0}px`
    const st = ScrollTrigger.create({
      trigger: '#carte-secrete',
      start: () => `top ${line()}`,
      end: () => `bottom ${line()}`,
      refreshPriority: -1, // mesuré après le pin-spacer de l'Acte 1, créé plus tard
      onToggle: (self) => setOverSecret(self.isActive),
    })
    return () => st.kill()
  }, [])

  const night = secretOpen && overSecret

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-500 motion-reduce:transition-none ${
        night ? 'border-paper/15 bg-night text-paper' : 'border-cobalt/15 bg-paper text-cobalt'
      }`}
    >
      <nav aria-label="Navigation principale" className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-4 max-[379px]:px-3 md:h-20 md:px-12">
        <a href="#" className="font-serif text-2xl leading-none font-medium tracking-[-0.01em] whitespace-nowrap max-[379px]:text-lg md:text-[1.75rem]">
          {hero.title}
        </a>
        <div className="flex items-center md:gap-2">
          <button type="button" onClick={onOpenMenu} className={`${linkClass} cursor-pointer`}>
            <span className="max-[419px]:hidden">La&nbsp;</span>Carte
            <Underline />
          </button>
          <a href={nav.accessHref} className={linkClass}>
            {nav.accessLabel}
            <Underline />
          </a>
          {/* bouton plein, angles droits comme l'enseigne émaillée de la devanture */}
          <a
            href={nav.reserveHref}
            className={`ml-1 inline-flex h-11 items-center px-4 font-caps text-base font-semibold tracking-[0.04em] transition-[background-color,color,scale] duration-300 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current max-[379px]:px-2.5 md:ml-3 md:h-12 md:px-6 md:text-lg ${
              night ? 'bg-paper text-night hover:bg-paper/85' : 'bg-cobalt text-paper hover:bg-night'
            }`}
          >
            {nav.reserveLabel}
          </a>
        </div>
      </nav>
    </header>
  )
}
