import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { dishes } from '../../data/content'

/** Fil d'encre : part du filet de l'Acte 2, passe au milieu de chaque gouttière plat/texte (positions mesurées). */
function drawThread(svg: SVGSVGElement, path: SVGPathElement, dishEls: HTMLElement[]) {
  const box = svg.getBoundingClientRect()
  if (!box.width) return // masqué en mobile
  const pts = [{ x: box.width * 0.54, y: 0 }]
  for (const dish of dishEls) {
    const r = dish.getBoundingClientRect()
    const fig = dish.querySelector('[data-figure]')!.getBoundingClientRect()
    const txt = dish.querySelector('[data-text]')!.getBoundingClientRect()
    const gutter = fig.right < txt.left ? (fig.right + txt.left) / 2 : (txt.right + fig.left) / 2
    pts.push({ x: gutter - box.left, y: r.top + r.height / 2 - box.top })
  }
  pts.push({ x: box.width / 2, y: box.height })
  let d = `M${pts[0].x} ${pts[0].y}`
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]
    const b = pts[i]
    const mid = (b.y - a.y) / 2
    d += ` C${a.x} ${a.y + mid} ${b.x} ${b.y - mid} ${b.x} ${b.y}`
  }
  svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`)
  path.setAttribute('d', d)
}

/**
 * Acte 3 — carnet de croquis : chaque plat « coule » sur le papier (masque tache d'encre),
 * arrive comme servi à table (scale), son nom chinois s'écrit dans la marge.
 */
export function Act3Dishes() {
  const sectionRef = useRef<HTMLElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const pathRef = useRef<SVGPathElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const svg = svgRef.current
    const path = pathRef.current
    if (!section || !svg || !path) return

    const dishEls = gsap.utils.toArray<HTMLElement>('[data-dish]', section)
    const redraw = () => drawThread(svg, path, dishEls)
    redraw()
    ScrollTrigger.addEventListener('refreshInit', redraw)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return () => ScrollTrigger.removeEventListener('refreshInit', redraw)
    }

    const ctx = gsap.context(() => {
      gsap.from('[data-head-reveal]', {
        autoAlpha: 0,
        y: 28,
        duration: 1.1,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: { trigger: '[data-table-head]', start: 'top 80%' },
      })

      gsap.fromTo(
        '[data-thread-path]',
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, ease: 'none', autoRound: false /* pathLength=1 : pas d'arrondi au px */, scrollTrigger: { trigger: '[data-list]', start: 'top 85%', end: 'bottom 70%', scrub: true } },
      )
      gsap.fromTo(
        '[data-thread-mobile]',
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-list]', start: 'top 75%', end: 'bottom 60%', scrub: true } },
      )

      dishEls.forEach((dish) => {
        const figure = dish.querySelector('[data-figure]')
        const img = dish.querySelector('[data-ink]')
        const text = dish.querySelector('[data-text]')

        // l'encre se répand pendant que le plat « arrive sur la table »
        gsap
          .timeline({ scrollTrigger: { trigger: figure, start: 'top 85%', end: 'center 50%', scrub: true } })
          .fromTo(img, { '--ink': '0%' }, { '--ink': '420%', ease: 'power1.in' }, 0)
          .fromTo(figure, { scale: 0.94 }, { scale: 1, ease: 'power2.out' }, 0)

        // parallaxe différentielle image / texte
        gsap.fromTo(figure, { y: 50 }, { y: -50, ease: 'none', scrollTrigger: { trigger: dish, start: 'top bottom', end: 'bottom top', scrub: true } })
        gsap.fromTo(text, { y: -20 }, { y: 20, ease: 'none', scrollTrigger: { trigger: dish, start: 'top bottom', end: 'bottom top', scrub: true } })

        const reveal = gsap.timeline({ scrollTrigger: { trigger: text, start: 'top 80%' } })
        reveal
          .from(dish.querySelectorAll('[data-cn-char]'), {
            autoAlpha: 0,
            y: 10,
            filter: 'blur(10px)',
            duration: 0.9,
            stagger: 0.12,
            ease: 'power2.out',
          })
          .from(dish.querySelectorAll('[data-line]'), { autoAlpha: 0, y: 18, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, 0.2)
      })
    }, section)

    return () => {
      ScrollTrigger.removeEventListener('refreshInit', redraw)
      ctx.revert()
    }
  }, [])

  return (
    <section ref={sectionRef} id="table" aria-labelledby="table-title" className="relative pt-[8vh] pb-[24vh]">
      <div className="relative mx-auto max-w-[1440px] px-6 md:px-12">
        <svg
          ref={svgRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-6 z-10 hidden h-full w-[calc(100%-6rem)] md:left-12 md:block"
        >
          <path ref={pathRef} data-thread-path pathLength={1} fill="none" strokeWidth={1} className="stroke-cobalt/25 [stroke-dasharray:1]" />
        </svg>

        <header data-table-head className="md:grid md:grid-cols-12 md:gap-x-6">
          <div className="md:col-span-6">
            <p data-head-reveal className="font-sans text-xs font-medium uppercase tracking-[0.28em] text-ink-muted md:text-sm">
              {dishes.eyebrow}
            </p>
            <h2
              data-head-reveal
              id="table-title"
              className="mt-6 font-serif text-[clamp(2.75rem,6.4vw,6.5rem)] leading-[0.95] font-medium tracking-[-0.02em] text-cobalt"
            >
              {dishes.title}
            </h2>
          </div>
          <p
            data-head-reveal
            className="mt-8 max-w-[30ch] font-serif text-2xl leading-snug italic text-cobalt md:col-span-4 md:col-start-9 md:mt-0 md:self-end md:text-3xl"
          >
            {dishes.lede}
          </p>
        </header>

        <div data-list className="relative mt-[14vh] md:mt-[20vh]">
          <span
            data-thread-mobile
            aria-hidden="true"
            className="absolute inset-y-0 -left-3 w-px origin-top bg-cobalt/20 md:hidden"
          />

          {dishes.dishes.map((dish, i) => {
            const signature = i === 0
            const imageLeft = i % 2 === 0
            return (
              <article
                key={dish.cn}
                data-dish
                aria-labelledby={`dish-${i}`}
                className={`md:grid md:grid-cols-12 md:items-center md:gap-x-6 ${i === 0 ? '' : 'mt-[16vh] md:mt-[22vh]'}`}
              >
                {/* bg-paper : parallaxe + scale isolent le groupe de fusion, le multiply doit avoir du papier dessous */}
                <figure
                  data-figure
                  className={`bg-paper md:row-start-1 ${
                    signature
                      ? 'w-full md:col-span-5 md:col-start-1'
                      : imageLeft
                        ? 'w-[80%] md:col-span-4 md:col-start-2 md:w-full'
                        : 'ml-auto w-[80%] md:col-span-4 md:col-start-9 md:w-full'
                  }`}
                >
                  <img
                    data-ink
                    src={dish.image.src}
                    width={dish.image.width}
                    height={dish.image.height}
                    alt={dish.image.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full mix-blend-multiply [--ink:420%] [mask-image:url(/assets/ink-blot.png)] [mask-position:50%_52%] [mask-repeat:no-repeat] [mask-size:var(--ink)]"
                  />
                </figure>

                <div
                  data-text
                  className={`mt-10 flex gap-5 md:row-start-1 md:mt-0 md:gap-8 ${
                    imageLeft ? 'md:col-span-4 md:col-start-8' : 'md:col-span-4 md:col-start-2'
                  }`}
                >
                  <p
                    lang="zh-Hans"
                    className="shrink-0 font-cn text-5xl leading-none font-medium text-cobalt [writing-mode:vertical-rl] md:text-7xl"
                  >
                    {[...dish.cn].map((char, k) => (
                      <span key={k} data-cn-char className="inline-block">
                        {char}
                      </span>
                    ))}
                  </p>
                  <div className="pt-1">
                    <p data-line className="font-sans text-[11px] font-semibold uppercase tracking-[0.26em] text-vermilion md:text-xs">
                      {dish.tag}
                    </p>
                    <h3
                      data-line
                      id={`dish-${i}`}
                      className={`mt-4 font-serif leading-[1.02] font-medium text-cobalt ${
                        signature ? 'text-5xl md:text-6xl' : 'text-[2rem] md:text-[2.75rem]'
                      }`}
                    >
                      {dish.name}
                    </h3>
                    {dish.pinyin && (
                      <p data-line className="mt-2 font-serif text-xl italic text-ink-muted">
                        {dish.pinyin}
                      </p>
                    )}
                    <p data-line className="mt-6 max-w-[40ch] text-base leading-[1.7] text-cobalt/85 md:text-[1.0625rem]">
                      {dish.description}
                    </p>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
