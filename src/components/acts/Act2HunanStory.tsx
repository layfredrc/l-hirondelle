import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { hero, story } from '../../data/content'
import { BrushRule } from '../Porcelain'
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
    <section ref={sectionRef} id="histoire" aria-labelledby="histoire-title" className="relative py-[14vh] md:py-[18vh]">
      <div className="relative mx-auto max-w-[1440px] px-6 md:px-12">
        {/* 湘 (le Hunan, premier caractère de l'enseigne) en filigrane de lavis : décor, la page le dit déjà en toutes lettres */}
        <span
          aria-hidden="true"
          lang="zh-Hans"
          className="pointer-events-none absolute -top-[6vh] right-0 font-brush text-[clamp(14rem,30vw,30rem)] leading-none text-wash/35 select-none md:right-12"
        >
          {hero.cnName.text[0]}
        </span>

        <div className="relative md:grid md:grid-cols-12 md:items-center md:gap-x-6">
          {/* l'aquarelle déborde jusqu'au bord gauche de l'écran, comme une peinture qui sort du rouleau */}
          {/* masque et multiply sur l'image même : un masque sur la figure isolerait le multiply (rectangle blanc) */}
          <figure
            className="-mx-6 md:col-span-7 md:row-span-2 md:mr-0 md:ml-[calc(-1*max(3rem,(100vw-1440px)/2+3rem))]"
          >
            <img
              data-ink
              src={story.image.src}
              width={story.image.width}
              height={story.image.height}
              alt={story.image.alt}
              loading="lazy"
              decoding="async"
              className="ink-reveal h-auto w-full mix-blend-multiply"
            />
          </figure>

          <h2
            id="histoire-title"
            className="mt-10 font-serif text-[clamp(2.75rem,5vw,5rem)] leading-[0.98] text-balance text-cobalt md:col-span-5 md:col-start-8 md:mt-0 md:self-end"
          >
            <InkTitle text={`${titleLead},`} tail={titleTail} />
          </h2>

          <div data-story className="mt-8 md:col-span-5 md:col-start-8 md:mt-10 md:self-start">
            <BrushRule className="h-3 w-40 text-cobalt md:w-56" />
            <p className="mt-8 max-w-[40ch] text-xl leading-[1.5] text-ink md:text-[1.5rem]">{story.text}</p>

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
