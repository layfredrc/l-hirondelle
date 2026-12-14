import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { dishes, PRICE_TBC } from '../../data/content'
import { InkTitle } from '../InkTitle'

/**
 * Acte 3 — La Table : trois plats pour une première visite, mis en page comme une carte de restaurant.
 * Chaque plat a son aquarelle posée à côté ; nom et prix reliés par des points de conduite.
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
    <section ref={sectionRef} id="table" aria-labelledby="table-title" className="relative py-[10vh] md:py-[14vh]">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <header data-table-head className="max-w-[40rem]">
          <h2
            id="table-title"
            className="font-serif text-[clamp(2.75rem,5.6vw,5.5rem)] leading-[0.95] font-medium tracking-[-0.02em] text-cobalt"
          >
            <InkTitle text={dishes.title} />
          </h2>
          <p data-head-reveal className="mt-5 text-xl leading-snug text-ink md:text-2xl">
            {dishes.lede}
          </p>
        </header>

        <ul className="mt-10 border-b border-cobalt/15 md:mt-16">
          {dishes.dishes.map((dish, i) => (
            <li key={dish.cn} className="border-t border-cobalt/15">
              <article
                aria-labelledby={`dish-${i}`}
                className="grid gap-y-4 py-8 md:grid-cols-12 md:items-center md:gap-x-6 md:py-8"
              >
                <img
                  src={dish.image.src}
                  width={dish.image.width}
                  height={dish.image.height}
                  alt={dish.image.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-auto max-h-44 w-auto max-w-44 object-contain mix-blend-multiply md:col-span-3 md:max-h-64 md:w-full md:max-w-none"
                />
                <div className="md:col-span-8 md:col-start-5">
                  {/* nom ……… prix : le pointillé remplit l'espace restant, comme sur une carte imprimée */}
                  <div className="flex items-baseline gap-3 max-md:flex-col max-md:gap-1">
                    <h3 id={`dish-${i}`} className="font-serif text-[1.75rem] leading-[1.05] font-medium text-cobalt md:text-[2.5rem]">
                      {dish.name}
                    </h3>
                    <span aria-hidden="true" className="hidden min-w-8 flex-1 border-b border-dotted border-cobalt/40 md:block" />
                    <p className="font-serif text-xl whitespace-nowrap text-ink tabular-nums md:text-2xl">{dish.price ?? PRICE_TBC}</p>
                  </div>
                  <p lang="zh-Hans" className="mt-2 font-cn text-xl font-medium tracking-[0.2em] text-cobalt/70 md:text-2xl">
                    {dish.cn}
                  </p>
                  <p className="mt-3 max-w-[52ch] text-lg leading-[1.55] text-ink md:text-xl">{dish.description}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>

        <div className="mt-10 md:mt-12">
          <button
            type="button"
            onClick={onOpenMenu}
            className="group inline-flex w-full cursor-pointer items-center justify-between gap-6 bg-cobalt px-6 py-4 font-caps text-base font-semibold tracking-[0.04em] text-paper transition-[background-color,scale] duration-300 hover:bg-night active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt md:w-auto md:text-lg"
          >
            {dishes.cta}
            <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">
              →
            </span>
          </button>
        </div>
      </div>
    </section>
  )
}
