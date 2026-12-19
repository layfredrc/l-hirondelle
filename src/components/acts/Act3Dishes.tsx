import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { dishes, type SpiceLevel } from '../../data/content'
import { InkTitle } from '../InkTitle'
import { SpiceGauge } from '../SpiceGauge'
import { BrushRule, Meander, Plate } from '../Porcelain'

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
    <section ref={sectionRef} id="table" aria-labelledby="table-title" className="relative py-[12vh] md:py-[16vh]">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <header data-table-head className="mx-auto max-w-[44rem] text-center">
          <h2
            id="table-title"
            className="font-serif text-[clamp(2.75rem,5vw,5rem)] leading-[0.98] text-balance text-cobalt"
          >
            <InkTitle text={dishes.title} />
          </h2>
          <BrushRule className="mx-auto mt-6 h-3 w-40 text-cobalt md:w-56" />
          <p data-head-reveal className="mt-6 text-xl leading-snug text-ink md:text-2xl">
            {dishes.lede}
          </p>
          {/* légende de la jauge de piment, une fois pour les trois plats */}
          <ul data-head-reveal aria-label="Légende du piment" className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-caps text-lg font-semibold tracking-[0.01em] text-ink-muted">
            {SPICE_LEGEND.map(([level, word]) => (
              <li key={level} className="flex items-center gap-2">
                <SpiceGauge level={level} className="h-4" />
                <span>{word}</span>
              </li>
            ))}
          </ul>
        </header>

        {/* service de porcelaine : chaque aquarelle sur son assiette qinghua, en quinconce gauche / droite */}
        <ul className="mt-14 space-y-16 md:mt-20 md:space-y-0">
          {dishes.dishes.map((dish, i) => {
            const flip = i % 2 === 1
            return (
              <li key={dish.cn} className={i > 0 ? 'md:-mt-10 lg:-mt-20' : ''}>
                <article aria-labelledby={`dish-${i}`} className="md:grid md:grid-cols-12 md:items-center md:gap-x-6">
                  {/* l'assiette : décor peint, l'aquarelle posée dessus en multiply (la glaçure remplace son blanc) */}
                  <div
                    className={`relative mx-auto aspect-square w-[min(100%,26rem)] md:w-full md:col-span-5 ${flip ? 'md:col-start-8 md:row-start-1' : 'md:col-start-1'}`}
                  >
                    <Plate seed={i + 2} className="absolute inset-0 size-full" />
                    <img
                      src={dish.image.src}
                      width={dish.image.width}
                      height={dish.image.height}
                      alt={dish.image.alt}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-[16%] size-[68%] object-contain mix-blend-multiply"
                    />
                  </div>

                  {/* le nom chinois en colonne, au pinceau, entre l'assiette et le texte (horizontal sur mobile) */}
                  <p
                    lang="zh-Hans"
                    aria-hidden="true"
                    className={`hidden font-cn text-[clamp(2.5rem,4vw,4rem)] leading-[1.05] text-cobalt md:col-span-1 md:block md:justify-self-center md:[writing-mode:vertical-rl] ${flip ? 'md:col-start-7 md:row-start-1' : 'md:col-start-6'}`}
                  >
                    {dish.cn}
                  </p>

                  <div className={`mt-8 md:col-span-5 md:mt-0 ${flip ? 'md:col-start-2 md:row-start-1 md:text-right' : 'md:col-start-7'}`}>
                    <p lang="zh-Hans" className="font-cn text-2xl tracking-[0.15em] text-cobalt md:sr-only">
                      {dish.cn}
                    </p>
                    <h3 id={`dish-${i}`} className="mt-2 font-serif text-[2rem] leading-[1.05] text-balance text-cobalt md:mt-0 md:text-[2.75rem]">
                      {dish.name}
                    </h3>
                    {/* repères comme sur une carte imprimée : piment puis mots séparés par « · » */}
                    <div className={`mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-caps text-lg font-semibold tracking-[0.01em] text-ink-muted ${flip ? 'md:justify-end' : ''}`}>
                      {dish.spice > 0 && <SpiceGauge level={dish.spice} className="h-4" />}
                      <p>{dish.tags.join(' · ')}</p>
                    </div>
                    <p className={`mt-4 max-w-[38ch] text-lg leading-[1.55] text-ink md:text-xl ${flip ? 'md:ml-auto' : ''}`}>{dish.description}</p>
                    {/* prix après un pointillé de carte imprimée ; absent = rien (jamais de crochet) */}
                    {dish.price && (
                      <p className="mt-5 flex max-w-[38ch] items-baseline gap-3 text-xl text-ink tabular-nums md:text-2xl">
                        <span aria-hidden="true" className="min-w-8 flex-1 border-b border-dotted border-cobalt/40" />
                        <span className="whitespace-nowrap">{dish.price}</span>
                      </p>
                    )}
                  </div>
                </article>
              </li>
            )
          })}
        </ul>

        {/* Formules & Sur place : un ruban de frise 回纹, comme le bord d'un plat */}
        <div className="mt-20 text-cobalt md:mt-28">
          <Meander className="text-wash" />
          <div className="flex flex-col items-center gap-4 py-8 text-center md:flex-row md:justify-center md:gap-10">
            <p className="font-caps text-lg font-semibold tracking-[0.01em] text-ink-muted">{dishes.onSite.label}</p>
            <ul className="flex flex-col gap-2 text-lg text-ink md:flex-row md:flex-wrap md:items-center">
              {dishes.onSite.points.map((point, i) => (
                <li key={point} className="flex items-center">
                  {i > 0 && <span aria-hidden="true" className="mx-4 size-1.5 rotate-45 bg-vermilion/70 max-md:hidden" />}
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <Meander className="text-wash" />
        </div>

        <div className="mt-10 text-center md:mt-12">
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
