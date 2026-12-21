import { useRef } from 'react'
import gsap from 'gsap'
import { offers } from '../../data/content'
import { cover, floatIn, revealIn, useMotion } from '../../lib/motion'
import { Chili } from '../Doodles'

/** Décalage en diagonale des trois offres (desktop), comme une carte qu'on lit de haut en bas. */
const place = ['md:col-start-2 md:row-start-1', 'md:col-start-3 md:row-start-2', 'md:col-start-2 md:row-start-3']

/**
 * Les bouteilles de Fleur, relevées (centres, en % de la section) : un même piment, sept fois, qui trace un quart
 * de cercle (rangée en haut, puis il plonge le long du bord droit) et pivote à chaque pas, pointe en avant le long de la courbe.
 * Sur mobile, le n° 5 disparaît et la courbe redescend dans la colonne de gauche, sous le titre.
 */
const curve = [
  { pos: 'left-[12.6%] top-[8.4%] md:left-[12.5%] md:top-[14.6%]', turn: '-rotate-[25deg]', motion: 'turn' },
  { pos: 'left-[37.4%] top-[8.4%] md:left-[37.5%] md:top-[14.6%]', turn: '-rotate-[25deg]', motion: 'fade' },
  { pos: 'left-[61%] top-[8.4%] md:left-[58.7%] md:top-[14.5%]', turn: '-rotate-[25deg]', motion: 'turn' },
  { pos: 'left-[84%] top-[10.9%] md:left-[80.6%] md:top-[18.9%]', turn: 'rotate-[15deg]', motion: 'fade' },
  { pos: 'max-md:hidden md:left-[91.3%] md:top-[37.5%]', turn: 'rotate-[45deg]', motion: 'fade' },
  { pos: 'left-[13.6%] top-[57%] md:left-[94.6%] md:top-[60.5%]', turn: 'rotate-[60deg]', motion: 'fade' },
  { pos: 'left-[13.3%] top-[91.3%] md:left-[95%] md:top-[84.7%]', turn: 'rotate-[75deg]', motion: 'fade' },
]

const linkClass =
  'group mt-4 inline-flex h-11 cursor-pointer items-center gap-2 text-sm uppercase tracking-[0.04em] text-cobalt md:gap-3 md:tracking-[0.06em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt md:text-base'

/** « Ce qu'on sert » : fond gris, la courbe de piments, titre à gauche, trois offres en quinconce. */
export function Offers({ onOpenMenu }: { onOpenMenu: () => void }) {
  const ref = useRef<HTMLElement>(null)
  useMotion(ref, (root) => {
    revealIn(root.querySelector('h2')!) // E7
    floatIn(root.querySelectorAll('article'), root.querySelector('article')!, { stagger: 0.1 }) // E8
    // E10 / E11 (Fleur, desktop et mobile) : n° 1 et 3 tournent de 36° (cover 0–35 % et 15–50 %), les autres apparaissent (cover 22–32 %)
    // mesuré sur le conteneur : un <svg> n'a pas d'offsetHeight (cover() rendrait NaN)
    const scrubbed = (el: SVGElement, a: number, b: number) => {
      const box = el.parentElement!
      return { trigger: box, start: cover(box, a), end: cover(box, b), scrub: true, invalidateOnRefresh: true }
    }
    root.querySelectorAll<SVGElement>('[data-scroll="turn"]').forEach((el, i) => {
      gsap.to(el, { rotation: 36, ease: 'none', scrollTrigger: scrubbed(el, i * 0.15, i * 0.15 + 0.35) })
    })
    root.querySelectorAll<SVGElement>('[data-scroll="fade"]').forEach((el) => {
      gsap.from(el, { opacity: 0, ease: 'none', scrollTrigger: scrubbed(el, 0.22, 0.32) })
    })
  })
  return (
    <section ref={ref} id="la-carte" aria-labelledby="offres-title" className="relative overflow-hidden bg-mist text-ink">
      {curve.map((c, i) => (
        // le conteneur centre et oriente le dessin ; GSAP ne touche que le dessin (il absorberait un `rotate` CSS posé dessus)
        <span key={i} aria-hidden="true" className={`absolute -translate-x-1/2 -translate-y-1/2 ${c.pos} ${c.turn}`}>
          <Chili data-scroll={c.motion} className="block w-[72px] text-ink md:w-[150px]" />
        </span>
      ))}
      <div className="relative mx-auto grid max-w-[1440px] grid-cols-2 gap-x-2 gap-y-14 px-5 pt-[174px] pb-24 md:grid-cols-4 md:gap-x-8 md:gap-y-7 md:px-6 md:pt-[319px] md:pb-[100px]">
        <h2 id="offres-title" className="row-start-1 text-xl uppercase md:self-start">
          {offers.title}
        </h2>
        {offers.items.map((item, i) => (
          <article key={item.name} className={`col-start-2 max-w-[333px] ${place[i]}`}>
            {/* en Courier, comme les intitulés de Fleur (le titre de section reste seul en Helvetica) */}
            <h3 className="font-sans text-lg uppercase">{item.name}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-soft md:text-base">{item.text}</p>
            {item.target === 'menu' ? (
              <button type="button" onClick={onOpenMenu} className={linkClass}>
                {item.action}
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </button>
            ) : (
              <a href={item.target} className={linkClass}>
                {item.action}
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
