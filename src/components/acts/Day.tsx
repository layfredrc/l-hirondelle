import { useRef } from 'react'
import gsap from 'gsap'
import { day, reviews } from '../../data/content'
import { cover, useMotion } from '../../lib/motion'
import { PhotoFrame } from '../PhotoFrame'

/** Placement en quinconce (desktop) : décalage, largeur, format, légende à droite ou à gauche. */
const layout = [
  { place: 'md:ml-[30%] md:w-[56%]', ratio: 'aspect-[3/2]', right: false },
  { place: 'md:ml-[3%] md:w-[24%]', ratio: 'aspect-[3/4]', right: false },
  { place: 'md:ml-[36%] md:w-[52%]', ratio: 'aspect-[3/2]', right: true },
  { place: 'md:ml-[7%] md:w-[24%]', ratio: 'aspect-[3/4]', right: false },
  { place: 'md:ml-[20%] md:w-[58%]', ratio: 'aspect-[16/9]', right: true },
]

/**
 * La journée en photos, qui défilent par-dessus la mention épinglée (E5, CSS seul : sticky + section transparente ;
 * « La carte », opaque, finit par la recouvrir). En sortie, chaque photo remonte plus vite que le défilement (E6).
 */
export function Day() {
  const ref = useRef<HTMLDivElement>(null)
  const mention = reviews.mentions[0]

  useMotion(ref, (root, isDesktop) => {
    root.querySelectorAll<HTMLElement>('li').forEach((li) =>
      gsap.to(li, {
        y: isDesktop ? -400 : -200,
        ease: 'none',
        scrollTrigger: { trigger: li, start: cover(li, 0.65), end: cover(li, 0.8), scrub: true, invalidateOnRefresh: true },
      }),
    )
  })

  return (
    <div ref={ref}>
      {mention && (
        <figure className="sticky top-0 flex h-svh flex-col items-center justify-center px-6 text-center text-ink">
          <blockquote className="max-w-[20ch] font-display text-3xl leading-tight font-light uppercase md:text-5xl">« {mention.quote} »</blockquote>
          <figcaption className="mt-6 flex flex-col items-center gap-1">
            <span className="text-ink-soft">
              {mention.author}, {mention.context}
            </span>
            <a href={mention.href} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 uppercase tracking-[0.06em] text-cobalt">
              {mention.source}
              <span aria-hidden="true">↗</span>
              <span className="sr-only"> (nouvel onglet)</span>
            </a>
          </figcaption>
        </figure>
      )}
      <section aria-label="La journée à L'Hirondelle" className={`relative z-10 mx-auto max-w-[1440px] px-6 pb-20 md:px-10 md:pb-28 ${mention ? '-mt-[30svh]' : 'pt-20 md:pt-28'}`}>
        <ol className="flex flex-col gap-16 md:gap-[18vh]">
          {day.map((item, i) => {
            const { place, ratio, right } = layout[i % layout.length]
            return (
              <li key={item.caption} className={`w-[86%] ${i % 2 ? 'self-end md:self-auto' : ''} ${place}`}>
                <figure>
                  <div className={ratio}>
                    <PhotoFrame photo={item.photo} />
                  </div>
                  <figcaption className={`-mx-2 mt-3 text-sm text-ink ${right ? 'text-right' : ''}`}>{/* fond papier : la légende reste lisible quand elle glisse sur la mention épinglée */}
                    <span className="bg-paper px-2 py-1 box-decoration-clone">{item.caption}</span>
                  </figcaption>
                </figure>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
