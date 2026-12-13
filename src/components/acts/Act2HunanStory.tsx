import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { story } from '../../data/content'

const [titleLead, titleTail] = story.title.split(', ')

/** Mot -> lettres en inline-block (pour l'encrage), mots gardés insécables, espaces en texte normal. */
function InkLetters({ text }: { text: string }) {
  return text.split(' ').map((word, w) => (
    <span key={w}>
      {w > 0 && ' '}
      <span className="inline-block whitespace-nowrap">
        {[...word].map((char, c) => (
          <span key={c} data-title-char className="inline-block">
            {char}
          </span>
        ))}
      </span>
    </span>
  ))
}

/**
 * Acte 2 — on ressort de la porte bleue sur le papier, et l'encre écrit la page :
 * titre encré lettre à lettre, aquarelle qui « coule », texte qui se remplit à la lecture.
 * La section remonte sous la fin du pin de l'Acte 1 (motion-safe:-mt) : le titre émerge
 * pendant que le voile cobalt vire au papier, sans écran vide.
 */
export function Act2HunanStory() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      // titre : même encrage que « L'Hirondelle » dans le hero
      gsap
        .timeline({ scrollTrigger: { trigger: '[data-head]', start: 'top 85%' } })
        .from('[data-eyebrow]', { autoAlpha: 0, y: 12, duration: 0.6, ease: 'power2.out' })
        .from(
          '[data-title-char]',
          { autoAlpha: 0, yPercent: 14, filter: 'blur(12px)', duration: 0.7, stagger: 0.02, ease: 'power2.out' },
          0.05,
        )
        .from('[data-cn-char]', { autoAlpha: 0, y: 10, filter: 'blur(10px)', duration: 0.7, stagger: 0.14, ease: 'power2.out' }, 0.35)

      // l'aquarelle se répand sur le papier
      gsap.fromTo(
        '[data-ink]',
        { '--ink': '0%' },
        { '--ink': '420%', ease: 'power1.in', scrollTrigger: { trigger: '[data-figure]', start: 'top 85%', end: 'center 45%', scrub: true } },
      )
      // parallaxe douce : vivante sans distraire la lecture
      gsap.fromTo(
        '[data-figure]',
        { y: -30 },
        { y: 30, ease: 'none', scrollTrigger: { trigger: '[data-body]', start: 'top bottom', end: 'bottom top', scrub: true } },
      )

      // le texte s'encre d'un trait, dès qu'il approche (non scrubé : jamais de paragraphe à moitié pâle pendant la lecture)
      gsap.from('[data-word]', {
        opacity: 0.12,
        duration: 0.5,
        stagger: 0.012,
        ease: 'power1.out',
        scrollTrigger: { trigger: '[data-fill]', start: 'top 85%' },
      })
      gsap.from('[data-quote-word]', {
        autoAlpha: 0,
        y: 8,
        filter: 'blur(8px)',
        duration: 0.55,
        stagger: 0.04,
        ease: 'power2.out',
        scrollTrigger: { trigger: '[data-quote]', start: 'top 85%' },
      })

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
              data-eyebrow
              className="font-sans text-xs font-medium uppercase tracking-[0.28em] text-ink-muted md:text-sm"
            >
              {story.eyebrow}
            </p>
            <h2
              id="histoire-title"
              className="mt-6 font-serif text-[clamp(2.75rem,6.4vw,6.5rem)] leading-[0.95] font-medium tracking-[-0.02em] text-cobalt"
            >
              <span className="sr-only">{story.title}</span>
              <span aria-hidden="true">
                <InkLetters text={`${titleLead},`} />
                <br />
                <em className="font-normal">
                  <InkLetters text={titleTail} />
                </em>
              </span>
            </h2>
          </div>
          <p
            lang="zh-Hans"
            aria-hidden="true"
            className="absolute top-0 right-0 font-cn text-2xl font-medium tracking-[0.35em] text-vermilion [writing-mode:vertical-rl] md:static md:col-start-12 md:justify-self-end md:text-5xl"
          >
            {[...story.margin].map((char, i) => (
              <span key={i} data-cn-char className="inline-block">
                {char}
              </span>
            ))}
          </p>
        </header>

        <div data-body className="relative mt-[12vh] md:mt-[16vh] md:grid md:grid-cols-12 md:gap-x-6">
          {/* bg-paper : la section (z-10) et la parallaxe isolent le groupe de fusion, le multiply doit avoir du papier dessous.
              Le masque d'encre est sur la figure pour que ce papier n'apparaisse pas en rectangle sur le voile cobalt. */}
          <figure data-figure data-ink className="ink-reveal bg-paper md:col-span-6 md:row-start-1">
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

          <span
            data-thread
            aria-hidden="true"
            className="absolute inset-y-0 -left-3 w-px origin-top bg-cobalt/20 md:static md:col-start-7 md:row-start-1 md:-mb-[30vh] md:justify-self-center"
          />

          <div className="mt-14 md:col-span-5 md:col-start-8 md:row-start-1 md:mt-[18vh]">
            <p data-fill className="max-w-[52ch] text-[1.0625rem] leading-[1.75] text-ink md:text-lg">
              {story.paragraphs[0].split(' ').map((word, i) => (
                <span key={i}>
                  {i > 0 && ' '}
                  <span
                    data-word
                    className={word.startsWith(story.accent) ? 'font-medium text-vermilion' : undefined}
                  >
                    {word}
                  </span>
                </span>
              ))}
            </p>
            <p
              data-quote
              className="mt-12 max-w-[22ch] font-serif text-3xl leading-[1.15] italic text-ink md:text-4xl"
            >
              {story.paragraphs[1].split(' ').map((word, i) => (
                <span key={i}>
                  {i > 0 && ' '}
                  <span data-quote-word className="inline-block">
                    {word}
                  </span>
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
