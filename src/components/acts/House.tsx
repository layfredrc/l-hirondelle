import { useRef } from 'react'
import { house } from '../../data/content'
import { loopDrawings, useMotion } from '../../lib/motion'
import { Chili, RiceBowl, Swallow, Wok } from '../Doodles'

/**
 * L'aplat bleu devanture, bord à bord : dessins au trait blancs posés librement en haut,
 * une ligne de trois colonnes en bas (titre, Jing & Chen, lien vers la carte).
 */
export function House({ onOpenMenu }: { onOpenMenu: () => void }) {
  const ref = useRef<HTMLElement>(null)
  useMotion(ref, loopDrawings)
  return (
    <section ref={ref} id="maison" aria-labelledby="maison-title" className="overflow-hidden bg-cobalt text-paper">
      <div className="mx-auto max-w-[1440px] px-6 pt-16 pb-14 md:px-10 md:pt-10 md:pb-12">
        {/* rangée de dessins, placés comme sur une nappe en papier : décor seulement */}
        <div className="relative hidden h-[42vh] min-h-72 md:block">
          <Swallow data-loop="breathe-y" className="absolute top-[4%] -left-6 w-52" />
          <Wok data-loop="swing" className="absolute top-[2%] left-[60%] w-48" />
          <Chili data-loop="wiggle" className="absolute top-[62%] left-[32%] w-36 -rotate-12" />
          <RiceBowl data-loop="breathe-x" className="absolute top-[46%] -right-12 w-44" />
        </div>
        <div className="mb-10 flex items-end gap-8 md:hidden">
          <Swallow data-loop="breathe-y" className="w-28" />
          <Chili data-loop="wiggle" className="w-24 -rotate-12" />
        </div>

        <div className="grid gap-6 md:grid-cols-[1fr_1.1fr_1fr] md:gap-10">
          <h2 id="maison-title" className="text-2xl uppercase md:text-[1.7rem]">
            {house.title}
          </h2>
          <p className="max-w-[46ch] text-lg leading-relaxed">{house.text}</p>
          <div>
            <button
              type="button"
              onClick={onOpenMenu}
              className="group inline-flex h-11 cursor-pointer items-center gap-3 text-lg uppercase tracking-[0.06em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper"
            >
              {house.link}
              <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
