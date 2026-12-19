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
      // l'aquarelle se répand sur le papier, une fois, au temps (jamais calée sur le scroll)
      gsap.fromTo(
        '[data-ink]',
        { '--ink': '0%' },
        { '--ink': '420%', duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: '[data-ink]', start: 'top 80%' } },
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
      className="relative z-10 py-[12vh] md:py-[14vh]"
    >
      <div className="relative mx-auto max-w-[1440px] px-6 md:px-12">
        <h2
          id="histoire-title"
          className="font-serif text-[clamp(2.5rem,4.2vw,4rem)] leading-[1] text-balance text-cobalt"
        >
          <InkTitle text={`${titleLead},`} tail={titleTail} />
        </h2>

        <div className="mt-10 md:mt-16 md:grid md:grid-cols-12 md:items-center md:gap-x-6">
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
            <p className="max-w-[44ch] text-2xl leading-[1.4] text-ink md:text-[1.75rem]">{story.text}</p>

            {/* Photo de Jing & Chen : affichée dès que story.photo existe (vraie photo : pas de multiply) */}
            {story.photo && (
              <figure className="mt-10 max-w-[20rem]">
                <img
                  src={story.photo.src}
                  width={story.photo.width}
                  height={story.photo.height}
                  alt={story.photo.alt}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
                <figcaption className="mt-3 text-base font-serif italic text-ink-soft">{story.photoCaption}</figcaption>
              </figure>
            )}
          </div>
        </div>

      </div>
    </section>
  )
}
