import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { story } from '../../data/content'
import { InkTitle } from '../InkTitle'

const [titleLead, titleTail] = story.title.split(', ')

/**
 * Acte 2 — on ressort de la porte bleue sur le papier : titre encré, aquarelle qui « coule », le récit.
 * La section remonte sous la fin du pin de l'Acte 1 (motion-safe:-mt) : le titre émerge
 * pendant que le voile cobalt vire au papier, sans écran vide. -14svh ≈ 12 % du pin (+=120%),
 * soit l'entrée à ~88 % de la timeline du hero, juste après le début du voile (0.84).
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
      gsap.from('[data-story]', {
        autoAlpha: 0,
        y: 16,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: '[data-story]', start: 'top 85%' },
      })
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="histoire"
      aria-labelledby="histoire-title"
      className="relative z-10 pb-[12vh] motion-safe:-mt-[14svh] md:pb-[14vh]"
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
            {/* Cadre photo de Jing & Chen : s'affiche dès que story.photo est renseigné dans content.ts.
                Vraie photo : pas de mix-blend-multiply, juste un filet discret. */}
            {story.photo && (
              <figure className="mt-10 max-w-xs border border-cobalt/15 p-2">
                <img
                  src={story.photo.src}
                  width={story.photo.width}
                  height={story.photo.height}
                  alt={story.photo.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full"
                />
              </figure>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
