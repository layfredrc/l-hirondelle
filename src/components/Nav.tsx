import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { hero, nav } from '../data/content'

/**
 * Nav minimale : absente pendant le hero, elle se pose quand l'Acte 2 prend l'écran.
 * Elle suit la section qu'elle survole : sur la Carte Secrète ouverte (fond bleu nuit),
 * elle bascule en bleu nuit flouté / texte papier, puis revient au papier en sortant.
 * Tant que la carte est verrouillée (fond papier), elle reste papier.
 */
export function Nav({ secretOpen }: { secretOpen: boolean }) {
  const headerRef = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(false)
  const [overSecret, setOverSecret] = useState(false)

  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: '#histoire',
      start: 'top 40%',
      refreshPriority: -1, // mesuré après le pin-spacer de l'Acte 1, créé plus tard
      onEnter: () => setShown(true),
      onLeaveBack: () => setShown(false),
    })
    return () => st.kill()
  }, [])

  useEffect(() => {
    // actif tant que la Carte Secrète passe sous le header (bord bas du header comme ligne de déclenchement)
    const line = () => `${headerRef.current?.offsetHeight ?? 0}px`
    const st = ScrollTrigger.create({
      trigger: '#carte-secrete',
      start: () => `top ${line()}`,
      end: () => `bottom ${line()}`,
      refreshPriority: -1,
      onToggle: (self) => setOverSecret(self.isActive),
    })
    return () => st.kill()
  }, [])

  const night = secretOpen && overSecret

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-40 transition-[opacity,translate,visibility,background-color,color] duration-700 ease-out motion-reduce:transition-none ${
        night ? 'bg-night/85 text-paper backdrop-blur-md' : 'bg-paper/90 text-cobalt'
      } ${shown ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-3 opacity-0'}`}
    >
      <nav className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-4 md:px-12 md:py-5">
        <a href="#" className="font-serif text-2xl font-medium tracking-[-0.01em] md:text-[1.75rem]">
          {hero.title}
        </a>
        <a
          href={nav.reserveHref}
          className="group relative py-2 font-sans text-xs font-semibold uppercase tracking-[0.24em] md:text-sm"
        >
          {nav.reserveLabel}
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-1 h-px origin-right scale-x-0 bg-vermilion transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100 group-focus-visible:origin-left group-focus-visible:scale-x-100"
          />
        </a>
      </nav>
    </header>
  )
}
