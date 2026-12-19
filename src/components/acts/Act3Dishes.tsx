import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { dishes, type SpiceLevel } from '../../data/content'
import { InkTitle } from '../InkTitle'
import { SpiceGauge } from '../SpiceGauge'

/** Légende de la jauge : mots repris du bandeau (« du doux au très relevé »). */
const SPICE_LEGEND: [SpiceLevel, string][] = [
  [1, 'doux'],
  [2, 'relevé'],
  [3, 'très relevé'],
]

/**
 * Acte 3 — La Table : trois plats pour une première visite, en grille éditoriale (3 colonnes, empilées sur mobile).
 * Aquarelle shui-mo visible d'emblée (pas de survol), nom chinois, nom, repères en petites capitales, description, prix.
 */
export function Act3Dishes({ onOpenMenu }: { onOpenMenu: () => void }) {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.from('[data-head-reveal]', {
        autoAlpha: 0,
        y: 24,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: { trigger: '[data-table-head]', start: 'top 85%' },
      })
    }, section)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} id="table" aria-labelledby="table-title" className="relative py-[12vh] md:py-[14vh]">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <header data-table-head className="max-w-[40rem]">
          <h2
            id="table-title"
            className="font-serif text-[clamp(2.5rem,4.2vw,4rem)] leading-[1] text-balance text-cobalt"
          >
            <InkTitle text={dishes.title} />
          </h2>
          <p data-head-reveal className="mt-5 text-xl leading-snug text-ink md:text-2xl">
            {dishes.lede}
          </p>
          {/* légende de la jauge de piment, une fois pour les trois plats */}
          <ul data-head-reveal aria-label="Légende du piment" className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 font-caps text-lg font-semibold tracking-[0.01em] text-ink-muted">
            {SPICE_LEGEND.map(([level, word]) => (
              <li key={level} className="flex items-center gap-2">
                <SpiceGauge level={level} className="h-4" />
                <span>{word}</span>
              </li>
            ))}
          </ul>
        </header>

        {/* grille éditoriale : les trois aquarelles visibles d'emblée, filets verticaux entre les colonnes */}
        <ul className="mt-12 grid gap-y-14 md:mt-16 md:grid-cols-3 md:gap-y-0 md:divide-x md:divide-cobalt/15">
          {dishes.dishes.map((dish, i) => (
            <li key={dish.cn} className="md:px-8 md:first:pl-0 md:last:pr-0 lg:px-10">
              <article aria-labelledby={`dish-${i}`} className="flex h-full flex-col">
                {/* cadre de hauteur fixe : les trois plats partagent la même ligne d'horizon */}
                <div className="flex h-56 items-end justify-center md:h-64 lg:h-72">
                  <img
                    src={dish.image.src}
                    width={dish.image.width}
                    height={dish.image.height}
                    alt={dish.image.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-auto max-w-full object-contain mix-blend-multiply"
                  />
                </div>
                <p lang="zh-Hans" className="mt-8 font-cn text-xl tracking-[0.2em] text-cobalt md:text-2xl">
                  {dish.cn}
                </p>
                <h3 id={`dish-${i}`} className="mt-2 font-serif text-[1.75rem] leading-[1.08] text-cobalt md:text-[2rem]">
                  {dish.name}
                </h3>
                {/* repères comme sur une carte imprimée : piment puis petites capitales séparées par « · » */}
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-caps text-lg font-semibold tracking-[0.01em] text-ink-muted">
                  {dish.spice > 0 && <SpiceGauge level={dish.spice} className="h-4" />}
                  <p>{dish.tags.join(' · ')}</p>
                </div>
                <p className="mt-3 text-lg leading-[1.55] text-ink">{dish.description}</p>
                {/* prix en pied de colonne, après un pointillé de carte imprimée ; absent = rien (jamais de crochet) */}
                {dish.price && (
                  <p className="mt-auto flex items-baseline gap-3 pt-5 text-xl text-ink tabular-nums md:text-2xl">
                    <span aria-hidden="true" className="min-w-8 flex-1 border-b border-dotted border-cobalt/40" />
                    <span className="whitespace-nowrap">{dish.price}</span>
                  </p>
                )}
              </article>
            </li>
          ))}
        </ul>

        {/* bandeau discret « Formules & Sur place » */}
        <div className="mt-14 border-y border-cobalt/15 py-5 md:mt-16 md:flex md:items-baseline md:gap-10">
          <p className="font-caps text-lg font-semibold tracking-[0.01em] text-ink-muted">{dishes.onSite.label}</p>
          <ul className="mt-3 flex flex-col gap-2 text-lg text-ink md:mt-0 md:flex-row md:flex-wrap md:gap-x-0">
            {dishes.onSite.points.map((point, i) => (
              <li key={point} className="flex items-center">
                {i > 0 && <span aria-hidden="true" className="mx-4 size-1 rounded-full bg-cobalt/50 max-md:hidden" />}
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 md:mt-10">
          <button
            type="button"
            onClick={onOpenMenu}
            className="group inline-flex h-12 cursor-pointer items-center gap-3 font-caps text-lg font-semibold tracking-[0.01em] text-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
          >
            <span className="underline decoration-cobalt/35 decoration-1 underline-offset-[6px] transition-[text-decoration-color] duration-300 group-hover:decoration-cobalt">
              {dishes.cta}
            </span>
            <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">
              →
            </span>
          </button>
        </div>
      </div>
    </section>
  )
}
