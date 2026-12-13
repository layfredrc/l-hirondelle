import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { dishes, type Dish } from '../../data/content'

/**
 * Point de passage du fil pour un plat : la gouttière entre l'illustration et son bloc voisin
 * ([data-thread-side]) quand ils sont côte à côte, sinon l'axe de l'illustration (le fil passe
 * alors derrière les blocs posés sur papier et ne réapparaît que dans les blancs).
 */
function threadPoint(dish: HTMLElement, box: DOMRect) {
  const fig = dish.querySelector('[data-figure]')!.getBoundingClientRect()
  const side = dish.querySelector('[data-thread-side]')?.getBoundingClientRect()
  let x = fig.left + fig.width / 2
  if (side && (fig.right <= side.left || side.right <= fig.left)) {
    x = fig.right <= side.left ? (fig.right + side.left) / 2 : (side.right + fig.left) / 2
  }
  return { x: x - box.left, y: fig.top + fig.height / 2 - box.top }
}

/** Fil d'encre : part du filet de l'Acte 2 et relie les plats (positions mesurées). */
function drawThread(svg: SVGSVGElement, path: SVGPathElement, dishEls: HTMLElement[]) {
  const box = svg.getBoundingClientRect()
  if (!box.width) return // masqué en mobile
  const pts = [{ x: box.width * 0.54, y: 0 }, ...dishEls.map((dish) => threadPoint(dish, box)), { x: box.width / 2, y: box.height }]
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

/** Gabarits éditoriaux : la signature ouvre en grand, les suivants alternent tailles et alignements, le bar finit titre en tête. */
type DishLayout =
  | { kind: 'signature' }
  | { kind: 'split'; figure: string; text: string }
  | { kind: 'titleFirst' }

const LAYOUTS: DishLayout[] = [
  { kind: 'signature' },
  { kind: 'split', figure: 'w-[80%] md:col-span-4 md:col-start-2 md:w-full', text: 'md:col-span-4 md:col-start-7 md:self-center' },
  {
    kind: 'split',
    figure: 'ml-auto w-[80%] md:col-span-5 md:col-start-7 md:w-full',
    text: 'md:col-span-4 md:col-start-2 md:self-end md:pb-[6vh]',
  },
  {
    kind: 'split',
    figure: 'w-[80%] md:col-span-4 md:col-start-3 md:w-full',
    text: 'md:col-span-4 md:col-start-8 md:self-start md:pt-[10vh]',
  },
  { kind: 'titleFirst' },
]

const fallbackLayout = (i: number): DishLayout => (i % 2 ? LAYOUTS[1] : LAYOUTS[2])

function CnName({ text, className }: { text: string; className: string }) {
  return (
    <p lang="zh-Hans" className={className}>
      {[...text].map((char, k) => (
        <span key={k} data-cn-char className="inline-block">
          {char}
        </span>
      ))}
    </p>
  )
}

/** Numérotation éditoriale : numéro, filet cobalt 15 %, étiquette vermillon. */
function DishRule({ index, tag }: { index: number; tag: string }) {
  return (
    <div data-rule className="flex items-center gap-4 md:gap-6">
      <span data-rule-num aria-hidden="true" className="font-serif text-lg italic tabular-nums text-cobalt md:text-xl">
        {String(index + 1).padStart(2, '0')}
      </span>
      <span data-rule-line aria-hidden="true" className="flex-1 origin-left border-t border-cobalt/15" />
      <span data-rule-tag className="font-sans text-[11px] font-semibold uppercase tracking-[0.26em] text-vermilion md:text-xs">
        {tag}
      </span>
    </div>
  )
}

function DishImage({ dish }: { dish: Dish }) {
  return (
    <img
      data-ink
      src={dish.image.src}
      width={dish.image.width}
      height={dish.image.height}
      alt={dish.image.alt}
      loading="lazy"
      decoding="async"
      className="h-auto w-full mix-blend-multiply ink-reveal"
    />
  )
}

function Pinyin({ dish, className = '' }: { dish: Dish; className?: string }) {
  if (!dish.pinyin) return null
  return (
    <p data-line className={`mt-2 font-serif text-xl italic text-ink-soft ${className}`}>
      {dish.pinyin}
    </p>
  )
}

const descriptionClass = 'text-base leading-[1.7] text-ink md:text-[1.0625rem]'

/*
 * bg-paper sur les figures : parallaxe + scale isolent le groupe de fusion, le multiply doit avoir du papier dessous.
 * bg-paper + relative sur les blocs texte : ils passent au-dessus du fil d'encre (SVG), qui ne court que dans les blancs.
 */
function DishBody({ dish, index, layout }: { dish: Dish; index: number; layout: DishLayout }) {
  const titleId = `dish-${index}`

  if (layout.kind === 'signature') {
    return (
      <div className="mt-10 md:mt-14">
        <figure data-figure className="relative mx-auto w-full bg-paper md:w-[min(44vw,620px)]">
          <DishImage dish={dish} />
        </figure>
        <div data-text className="relative mx-auto mt-10 max-w-3xl bg-paper text-center md:mt-14">
          <CnName text={dish.cn} className="font-cn text-6xl leading-none font-medium tracking-[0.12em] text-cobalt md:text-8xl" />
          <h3 data-line id={titleId} className="mt-6 font-serif text-5xl leading-none font-medium tracking-[-0.01em] text-cobalt md:text-7xl">
            {dish.name}
          </h3>
          <Pinyin dish={dish} />
          <p data-line className={`mx-auto mt-6 max-w-[46ch] md:text-lg ${descriptionClass}`}>
            {dish.description}
          </p>
        </div>
      </div>
    )
  }

  if (layout.kind === 'titleFirst') {
    return (
      <div className="mt-10 md:mt-14 md:grid md:grid-cols-12 md:gap-x-6">
        <div data-text className="relative bg-paper md:col-span-10 md:col-start-2 md:flex md:items-end md:gap-10">
          <CnName text={dish.cn} className="font-cn text-5xl leading-none font-medium text-cobalt md:shrink-0 md:text-8xl" />
          <h3
            data-line
            id={titleId}
            className="mt-5 max-w-[16ch] font-serif text-[2.25rem] leading-[1.02] font-medium text-cobalt md:mt-0 md:max-w-[22ch] md:pb-1 md:text-5xl"
          >
            {dish.name}
          </h3>
        </div>
        <figure data-figure className="relative mt-10 w-full bg-paper md:col-span-6 md:col-start-6 md:row-start-2 md:mt-8">
          <DishImage dish={dish} />
        </figure>
        <div
          data-text
          data-thread-side
          className="relative mt-8 bg-paper md:col-span-3 md:col-start-2 md:row-start-2 md:mt-0 md:self-end md:pb-[8vh]"
        >
          <Pinyin dish={dish} className="mt-0" />
          <p data-line className={`mt-4 max-w-[40ch] ${descriptionClass}`}>
            {dish.description}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-10 md:mt-14 md:grid md:grid-cols-12 md:gap-x-6">
      <figure data-figure className={`relative bg-paper md:row-start-1 ${layout.figure}`}>
        <DishImage dish={dish} />
      </figure>
      <div data-text data-thread-side className={`relative mt-10 flex gap-5 bg-paper md:row-start-1 md:mt-0 md:gap-8 ${layout.text}`}>
        <CnName
          text={dish.cn}
          className="shrink-0 font-cn text-5xl leading-none font-medium text-cobalt [writing-mode:vertical-rl] md:text-7xl"
        />
        <div className="pt-1">
          <h3 data-line id={titleId} className="font-serif text-[2rem] leading-[1.02] font-medium text-cobalt md:text-[2.75rem]">
            {dish.name}
          </h3>
          <Pinyin dish={dish} />
          <p data-line className={`mt-6 max-w-[40ch] ${descriptionClass}`}>
            {dish.description}
          </p>
        </div>
      </div>
    </div>
  )
}

/**
 * Acte 3 — carnet de croquis : chaque plat « coule » sur le papier (masque tache d'encre),
 * arrive comme servi à table (scale), son nom chinois s'écrit. Numérotation 01–05 à filets,
 * gabarits variés pour casser la répétition (signature centrée, bar titre en tête).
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
        y: 24,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: { trigger: '[data-table-head]', start: 'top 85%' },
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
        const texts = dish.querySelectorAll<HTMLElement>('[data-text]')

        // numérotation : le filet se trace, numéro et étiquette se posent
        gsap
          .timeline({ scrollTrigger: { trigger: dish.querySelector('[data-rule]'), start: 'top 85%' } })
          .fromTo(dish.querySelector('[data-rule-line]'), { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'power3.out' }, 0)
          .from(dish.querySelector('[data-rule-num]'), { autoAlpha: 0, y: 8, duration: 0.5, ease: 'power2.out' }, 0)
          .from(dish.querySelector('[data-rule-tag]'), { autoAlpha: 0, duration: 0.5, ease: 'power1.out' }, 0.2)

        // l'encre se répand pendant que le plat « arrive sur la table »
        gsap
          .timeline({ scrollTrigger: { trigger: figure, start: 'top 85%', end: 'center 50%', scrub: true } })
          .fromTo(img, { '--ink': '0%' }, { '--ink': '420%', ease: 'power1.in' }, 0)
          .fromTo(figure, { scale: 0.94 }, { scale: 1, ease: 'power2.out' }, 0)

        // parallaxe différentielle image / texte
        gsap.fromTo(figure, { y: 50 }, { y: -50, ease: 'none', scrollTrigger: { trigger: dish, start: 'top bottom', end: 'bottom top', scrub: true } })

        texts.forEach((text) => {
          gsap.fromTo(text, { y: -20 }, { y: 20, ease: 'none', scrollTrigger: { trigger: dish, start: 'top bottom', end: 'bottom top', scrub: true } })
          // apparition franche et précoce : le texte est entier avant d'être lu
          gsap
            .timeline({ scrollTrigger: { trigger: text, start: 'top 85%' } })
            .from(text.querySelectorAll('[data-cn-char]'), {
              autoAlpha: 0,
              y: 10,
              filter: 'blur(10px)',
              duration: 0.6,
              stagger: 0.08,
              ease: 'power2.out',
            })
            .from(text.querySelectorAll('[data-line]'), { autoAlpha: 0, y: 14, duration: 0.6, stagger: 0.07, ease: 'power3.out' }, 0.1)
        })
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
          className="pointer-events-none absolute inset-y-0 left-6 z-0 hidden h-full w-[calc(100%-6rem)] md:left-12 md:block"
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
            className="mt-8 max-w-[30ch] font-serif text-2xl leading-snug italic text-ink md:col-span-4 md:col-start-9 md:mt-0 md:self-end md:text-3xl"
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

          {dishes.dishes.map((dish, i) => (
            <article
              key={dish.cn}
              data-dish
              aria-labelledby={`dish-${i}`}
              className={i === 0 ? undefined : 'mt-[14vh] md:mt-[20vh]'}
            >
              <DishRule index={i} tag={dish.tag} />
              <DishBody dish={dish} index={i} layout={LAYOUTS[i] ?? fallbackLayout(i)} />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
