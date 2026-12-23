import { useRef } from 'react'
import gsap from 'gsap'
import { day, reviews, ui } from '../../data/content'
import { EASE, cover, useMotion } from '../../lib/motion'
import { PhotoFrame } from '../PhotoFrame'

/**
 * Placement mesuré sur Fleur (docs/fleur-audit.md) en % de la largeur de page, mobile puis desktop :
 * décalage, largeur, format de chaque photo.
 */
const layout = [
  { place: 'ml-[18.2%] w-[63.6%] md:w-[63.7%]', ratio: 'aspect-[3/2] md:aspect-[917/597]' },
  { place: 'ml-[5.4%] w-[50.5%] md:ml-[6%] md:w-[26.25%]', ratio: 'aspect-[3/4] md:aspect-[378/502]' },
  { place: 'ml-[27.4%] w-[64.9%] md:ml-[35.3%] md:w-[54.7%]', ratio: 'aspect-[3/2] md:aspect-[788/518]' },
  { place: 'ml-[8.7%] w-[37.2%] md:ml-[8%] md:w-[25%]', ratio: 'aspect-[3/4] md:aspect-[360/473]' },
  { place: 'ml-[9%] w-[82%] md:ml-[20%] md:w-[59.9%]', ratio: 'aspect-[3/2] md:aspect-[863/472]' },
]

/**
 * E5 : la mention presse, épinglée (sticky) dans le conteneur qui va de « La journée » à « Réserver » (App.tsx) :
 * les photos passent dessus, puis chaque section opaque qui suit la recouvre. Sur mobile, elle apparaît en montant (comme Fleur).
 */
export function PressQuote() {
  const ref = useRef<HTMLElement>(null)
  const mention = reviews.mentions[0]
  useMotion(ref, (root, isDesktop) => {
    if (isDesktop) return
    gsap.from(root.children, { autoAlpha: 0, y: 60, duration: 1, ease: EASE.float, scrollTrigger: { trigger: root.firstElementChild, start: 'top bottom', once: true } })
  })
  if (!mention) return null
  return (
    <figure ref={ref} className="sticky top-0 flex h-svh flex-col items-center justify-center px-6 text-center text-ink">
      {/* espaces insécables : les guillemets ne restent jamais seuls sur une ligne */}
      <blockquote className="max-w-[863px] font-display text-[30px] leading-[1.23] font-light text-balance uppercase md:text-[62px]">{ui.quotes[0]}{mention.quote}{ui.quotes[1]}</blockquote>
      <figcaption className="mt-5 md:mt-6">
        <a
          href={mention.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block py-3 text-[17px] text-balance underline-offset-4 hover:text-cobalt hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink md:text-lg"
        >
          {mention.author}{ui.comma}{mention.context}
          <span aria-hidden="true">{'\u00a0'}↗</span>
          <span className="sr-only"> ({mention.source}) {ui.newTab}</span>
        </a>
      </figcaption>
    </figure>
  )
}

/** La journée en photos (section transparente, au-dessus de la mention). En sortie, chaque photo remonte plus vite que le défilement (E6). */
export function Day() {
  const ref = useRef<HTMLElement>(null)

  useMotion(ref, (root) => {
    root.querySelectorAll<HTMLElement>('li').forEach((li) =>
      gsap.to(li, {
        y: -400,
        ease: 'none',
        scrollTrigger: { trigger: li, start: cover(li, 0.65), end: cover(li, 0.8), scrub: true, invalidateOnRefresh: true },
      }),
    )
  })

  return (
    <section ref={ref} id="journee" aria-label={ui.dayLabel} className="relative z-10 mx-auto max-w-[1440px] pb-20">
      <ol className="flex flex-col gap-[165px] md:gap-[224px]">
        {day.map((item, i) => (
          <li key={item.caption} className={layout[i % layout.length].place}>
            <figure>
              <div className={layout[i % layout.length].ratio}>
                <PhotoFrame photo={item.photo} />
              </div>
              <figcaption className="mt-1 text-[15px] text-ink md:mt-3 md:text-base">{item.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ol>
    </section>
  )
}
