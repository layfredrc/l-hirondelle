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
 * Header permanent : barre plate pleine largeur, filet fin, papier translucide légèrement flouté.
 * La Carte (modale), Accès (ancre plan), Réserver. Apparaît en fondu à la fin de l'intro du hero.
 * Sur les fonds bleu nuit (Carte Secrète ouverte, footer), il bascule en bleu nuit / texte papier.
 */
export function Nav({ secretOpen, revealed, onOpenMenu }: { secretOpen: boolean; revealed: boolean; onOpenMenu: () => void }) {
  const headerRef = useRef<HTMLElement>(null)
  const [overSecret, setOverSecret] = useState(false)
  const [overFooter, setOverFooter] = useState(false)

  useEffect(() => {
    // actif tant qu'une zone bleu nuit passe sous le header (bord bas du header comme ligne de déclenchement)
    const line = () => `${headerRef.current?.offsetHeight ?? 0}px`
    const watch = (trigger: string, set: (v: boolean) => void) =>
      ScrollTrigger.create({ trigger, start: () => `top ${line()}`, end: () => `bottom ${line()}`, onToggle: (self) => set(self.isActive) })
    const triggers = [watch('#carte-secrete', setOverSecret), watch('#reserver', setOverFooter)]
    return () => triggers.forEach((st) => st.kill())
  }, [])

  const night = (secretOpen && overSecret) || overFooter

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-40 border-b backdrop-blur-sm transition-[background-color,border-color,color,opacity,visibility] duration-700 motion-reduce:transition-none ${
        night ? 'border-paper/10 bg-night/90 text-paper' : 'border-cobalt/10 bg-paper/80 text-cobalt'
      } ${revealed ? 'visible opacity-100' : 'invisible opacity-0'}`}
    >
      <nav aria-label="Navigation principale" className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-4 max-[379px]:px-3 md:h-16 md:px-12">
        <a href="#" className="font-serif text-2xl leading-none font-medium tracking-[-0.01em] whitespace-nowrap max-[379px]:text-lg md:text-[1.6rem]">
          {hero.title}
        </a>
        <div className="flex items-center md:gap-3">
          <button type="button" onClick={onOpenMenu} className={`${linkClass} cursor-pointer`}>
            <span className="max-[419px]:hidden">La&nbsp;</span>Carte
            <Underline />
          </button>
          <a href={nav.accessHref} className={linkClass}>
            {nav.accessLabel}
            <Underline />
          </a>
          {/* Réserver : même petite capitale, séparée par un filet vertical et marquée d'un point vermillon (le sceau) */}
          <span aria-hidden="true" className="mx-1 h-5 w-px bg-current opacity-20 md:mx-2" />
          <a href={nav.reserveHref} className={`${linkClass} gap-2`}>
            <span aria-hidden="true" className="size-1.5 rounded-full bg-vermilion" />
            {nav.reserveLabel}
            <Underline />
          </a>
        </div>
      </nav>
    </header>
  )
}
