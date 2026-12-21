import { useRef } from 'react'
import gsap from 'gsap'
import { offers } from '../../data/content'
import { cover, floatIn, revealIn, useMotion } from '../../lib/motion'
import { Chili, RiceBowl, Wok } from '../Doodles'

/** Décalage en diagonale des trois offres (desktop), comme une carte qu'on lit de haut en bas. */
const place = ['md:col-start-2 md:row-start-1', 'md:col-start-3 md:row-start-2', 'md:col-start-2 md:row-start-3']

const linkClass =
  'group mt-4 inline-flex h-11 cursor-pointer items-center gap-3 text-base uppercase tracking-[0.06em] text-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt'

/** « La carte » : fond gris, deux dessins au trait, titre à gauche, trois offres en quinconce. */
export function Offers({ onOpenMenu }: { onOpenMenu: () => void }) {
  const ref = useRef<HTMLElement>(null)
  useMotion(ref, (root) => {
    revealIn(root.querySelector('h2')!) // E7
    floatIn(root.querySelectorAll('article'), root.querySelector('article')!, { stagger: 0.1 }) // E8
    // E10 : le piment tourne avec le défilement ; E11 : bol et wok apparaissent
    const chili = root.querySelector<HTMLElement>('[data-scroll="turn"]')
    if (chili) gsap.to(chili, { rotation: '+=36', ease: 'none', scrollTrigger: { trigger: chili, start: cover(chili, 0), end: cover(chili, 0.35), scrub: true, invalidateOnRefresh: true } })
    root.querySelectorAll<HTMLElement>('[data-scroll="fade"]').forEach((el) =>
      gsap.from(el, { autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: el, start: cover(el, 0.22), end: cover(el, 0.32), scrub: true, invalidateOnRefresh: true } }),
    )
  })
  return (
    <section ref={ref} id="la-carte" aria-labelledby="offres-title" className="relative overflow-hidden bg-mist text-ink">
      <div className="mx-auto max-w-[1440px] px-6 py-16 md:px-10 md:py-20">
        {/* un piment qui sort du cadre, comme posé sur la nappe */}
        <Chili data-scroll="turn" className="absolute top-10 -right-10 w-44 rotate-[18deg] text-ink max-md:hidden" />
        <div className="mb-12 flex items-end gap-16 text-ink md:mb-16 md:pl-[8%]">
          <RiceBowl data-scroll="fade" className="w-20 md:w-24" />
          <Wok data-scroll="fade" className="w-28 md:w-36" />
        </div>
        <div className="grid gap-12 md:grid-cols-[1fr_1fr_1fr_0.6fr] md:gap-x-10 md:gap-y-16">
          <h2 id="offres-title" className="text-xl uppercase md:row-start-2 md:self-start">
            {offers.title}
          </h2>
          {offers.items.map((item, i) => (
            <article key={item.name} className={`max-w-[34ch] ${place[i]}`}>
              <h3 className="text-lg uppercase tracking-[0.04em]">{item.name}</h3>
              <p className="mt-3 leading-relaxed text-ink-soft">{item.text}</p>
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
      </div>
    </section>
  )
}
