import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { story } from '../../data/content'

const [titleLead, titleTail] = story.title.split(', ')

/**
 * Acte 2 — on ressort de la porte bleue sur le papier : pause éditoriale.
 * La section remonte sous la fin du pin de l'Acte 1 (motion-safe:-mt) pour que
 * le titre émerge pendant que le voile cobalt vire au papier, sans écran vide.
 */
export function Act2HunanStory() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      gsap.from('[data-reveal]', {
        autoAlpha: 0,
        y: 28,
        duration: 1.1,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: { trigger: '[data-head]', start: 'top 80%' },
      })
      gsap.from('[data-reveal-body]', {
        autoAlpha: 0,
        y: 24,
        duration: 1.1,
        ease: 'power3.out',
        stagger: 0.15,
        scrollTrigger: { trigger: '[data-body]', start: 'top 70%' },
      })
      gsap.from('[data-illustration]', {
        autoAlpha: 0,
        duration: 1.6,
        ease: 'power2.out',
        scrollTrigger: { trigger: '[data-body]', start: 'top 80%' },
      })
      // parallaxe douce : vivante sans distraire la lecture
      gsap.fromTo(
        '[data-parallax]',
        { y: -30 },
        { y: 30, ease: 'none', scrollTrigger: { trigger: '[data-body]', start: 'top bottom', end: 'bottom top', scrub: true } },
      )
      // fil d'encre qui se déroule et mène vers la table (Acte 3)
      gsap.fromTo(
        '[data-thread]',
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-body]', start: 'top 75%', end: 'bottom 40%', scrub: true } },
      )
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="histoire"
      aria-labelledby="histoire-title"
      className="relative z-10 pb-[22vh] motion-safe:-mt-[55svh] md:pb-[30vh]"
    >
      <div className="relative mx-auto max-w-[1440px] px-6 pt-[8vh] md:px-12">
        <header data-head className="relative md:grid md:grid-cols-12 md:gap-x-6">
          <div className="pr-14 md:col-span-9 md:pr-0">
            <p
              data-reveal
              className="font-sans text-xs font-medium uppercase tracking-[0.28em] text-ink-muted md:text-sm"
            >
              {story.eyebrow}
            </p>
            <h2
              data-reveal
              id="histoire-title"
              className="mt-6 font-serif text-[clamp(2.75rem,6.4vw,6.5rem)] leading-[0.95] font-medium tracking-[-0.02em] text-cobalt"
            >
              {titleLead},
              <br />
              <em className="font-normal">{titleTail}</em>
            </h2>
          </div>
          <p
            data-reveal
            lang="zh-Hans"
            aria-hidden="true"
            className="absolute top-0 right-0 font-cn text-2xl font-medium tracking-[0.35em] text-vermilion [writing-mode:vertical-rl] md:static md:col-start-12 md:justify-self-end md:text-5xl"
          >
            {story.margin}
          </p>
        </header>

        <div data-body className="relative mt-[12vh] md:mt-[16vh] md:grid md:grid-cols-12 md:gap-x-6">
          {/* bg-paper : le transform de parallaxe isole le groupe de fusion, le multiply doit avoir du papier dessous */}
          <figure data-parallax className="bg-paper md:col-span-6 md:row-start-1">
            <img
              data-illustration
              src={story.image.src}
              width={story.image.width}
              height={story.image.height}
              alt={story.image.alt}
              loading="lazy"
              decoding="async"
              className="h-auto w-full mix-blend-multiply"
            />
          </figure>

          <span
            data-thread
            aria-hidden="true"
            className="absolute inset-y-0 -left-3 w-px origin-top bg-cobalt/20 md:static md:col-start-7 md:row-start-1 md:-mb-[30vh] md:justify-self-center"
          />

          <div className="mt-14 md:col-span-5 md:col-start-8 md:row-start-1 md:mt-[18vh]">
            <p data-reveal-body className="max-w-[52ch] text-[1.0625rem] leading-[1.75] text-cobalt/85 md:text-lg">
              {story.paragraphs[0]}
            </p>
            <p
              data-reveal-body
              className="mt-12 max-w-[22ch] font-serif text-3xl leading-[1.15] italic text-cobalt md:text-4xl"
            >
              {story.paragraphs[1]}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
