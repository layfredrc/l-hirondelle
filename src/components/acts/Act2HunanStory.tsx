import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { story } from '../../data/content'
import { InkTitle } from '../InkTitle'

const [titleLead, titleTail] = story.title.split(', ')

/**
 * Acte 2 — sous le hero d'un écran, le récit : titre encré, aquarelle qui « coule », Jing & Chen.
 */
export function Act2HunanStory() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      // l'aquarelle se répand sur le papier
      gsap.fromTo(
        '[data-ink]',
        { '--ink': '0%' },
        { '--ink': '420%', ease: 'power1.in', scrollTrigger: { trigger: '[data-ink]', start: 'top 85%', end: 'center 45%', scrub: true } },
      )
      gsap.utils.toArray<HTMLElement>('[data-story]').forEach((el) =>
        gsap.from(el, { autoAlpha: 0, y: 16, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } }),
      )
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="histoire"
      aria-labelledby="histoire-title"
      className="vignette z-10 pb-[12vh] md:pb-[14vh]"
    >
      <div className="relative mx-auto max-w-[1440px] px-6 pt-[8vh] md:px-12">
        <h2
          id="histoire-title"
          className="font-serif text-[clamp(2.75rem,6.4vw,6.5rem)] leading-[0.95] font-medium tracking-[-0.02em] text-cobalt"
        >
          <InkTitle text={`${titleLead},`} tail={titleTail} />
        </h2>

        <div className="mt-10 md:mt-[8vh] md:grid md:grid-cols-12 md:items-center md:gap-x-6">
          {/* bg-paper : la section (z-10) isole le groupe de fusion, le multiply doit avoir du papier dessous.
              Le masque d'encre est sur la figure pour que ce papier n'apparaisse pas en rectangle sur le voile cobalt. */}
          <figure data-ink className="ink-reveal bg-paper md:col-span-6">
            <img
              src={story.image.src}
              width={story.image.width}
              height={story.image.height}
              alt={story.image.alt}
              loading="lazy"
              decoding="async"
              className="h-auto w-full mix-blend-multiply"
            />
          </figure>

          <div data-story className="mt-10 md:col-span-5 md:col-start-8 md:mt-0">
            <p className="max-w-[44ch] font-serif text-2xl leading-[1.4] text-ink md:text-[1.75rem]">{story.text}</p>

            {/* Cadre 4/3 prêt pour la photo de Jing & Chen (story.photo dans content.ts).
                Vraie photo : pas de mix-blend-multiply, juste un filet discret. */}
            <figure className="mt-10 max-w-[20rem]">
              <div className="aspect-[4/3] border border-cobalt/15 p-2">
                {story.photo ? (
                  <img
                    src={story.photo.src}
                    width={story.photo.width}
                    height={story.photo.height}
                    alt={story.photo.alt}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover"
                  />
                ) : (
                  <div aria-hidden="true" className="grid size-full place-items-center bg-cobalt/[0.05] font-cn text-5xl text-cobalt/15">
                    湘
                  </div>
                )}
              </div>
              <figcaption className="mt-3 font-serif text-base italic text-ink-soft">{story.photoCaption}</figcaption>
            </figure>
          </div>
        </div>

        {/* repères maison */}
        <ul data-story className="mt-14 grid grid-cols-2 border-t border-cobalt/15 md:mt-[8vh] md:grid-cols-4">
          {story.facts.map((fact) => (
            <li key={fact.lead} className="border-b border-cobalt/15 py-5 pr-4 md:border-b-0 md:border-l md:py-6 md:pl-6 md:first:border-l-0 md:first:pl-0">
              <p className="font-serif text-[1.75rem] leading-none font-medium text-cobalt md:text-[2.25rem]">{fact.lead}</p>
              <p className="mt-2 font-caps text-base font-semibold tracking-[0.04em] text-ink-muted md:text-lg">{fact.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
