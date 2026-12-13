import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { hero, invitation } from '../../data/content'

/**
 * Acte 5 — l'invitation : le plan shui-mo se dépose à l'encre, un battement vermillon marque
 * la porte du 43, la théière fume à côté des infos pratiques. Fin sur le nom de la maison,
 * en grand, comme un sceau au bas de la page.
 */
export function Act5Footer() {
  const rootRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      gsap.from('[data-head-reveal]', {
        autoAlpha: 0,
        y: 24,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: { trigger: '[data-head]', start: 'top 85%' },
      })

      // le plan et la théière « coulent » sur le papier
      gsap.utils.toArray<HTMLElement>('[data-figure]').forEach((figure) => {
        gsap
          .timeline({ scrollTrigger: { trigger: figure, start: 'top 85%', end: 'center 55%', scrub: true } })
          .fromTo(figure.querySelector('[data-ink]'), { '--ink': '0%' }, { '--ink': '420%', ease: 'power1.in' }, 0)
          .fromTo(figure, { scale: 0.96 }, { scale: 1, ease: 'power2.out' }, 0)
      })
      gsap.fromTo(
        '[data-teapot]',
        { y: 30 },
        { y: -30, ease: 'none', scrollTrigger: { trigger: '[data-head]', start: 'top bottom', end: 'bottom top', scrub: true } },
      )

      // l'onde n'apparaît qu'une fois le plan déposé
      gsap.from('[data-pin]', {
        autoAlpha: 0,
        duration: 0.6,
        scrollTrigger: { trigger: '[data-map]', start: 'center 60%' },
      })

      gsap.from('[data-info]', {
        autoAlpha: 0,
        y: 16,
        duration: 0.6,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: '[data-infos]', start: 'top 85%' },
      })

      gsap.from('[data-wordmark-char]', {
        yPercent: 105,
        duration: 1,
        ease: 'power4.out',
        stagger: 0.035,
        scrollTrigger: { trigger: '[data-wordmark]', start: 'top 95%' },
      })
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <footer ref={rootRef} id="reserver" aria-labelledby="reserver-title" className="relative overflow-hidden pt-[16vh] md:pt-[22vh]">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <header data-head className="relative md:grid md:grid-cols-12 md:gap-x-6">
          <div className="pr-24 md:col-span-8 md:pr-0">
            <p data-head-reveal className="font-sans text-xs font-medium uppercase tracking-[0.28em] text-ink-muted md:text-sm">
              {invitation.eyebrow}
            </p>
            <h2
              data-head-reveal
              id="reserver-title"
              className="mt-6 max-w-[14ch] font-serif text-[clamp(2.75rem,6.4vw,6.5rem)] leading-[0.95] font-medium tracking-[-0.02em] text-cobalt"
            >
              {invitation.title}
            </h2>
          </div>
          {/* bg-paper : la parallaxe et le scale isolent le groupe de fusion, le multiply doit avoir du papier dessous */}
          <figure
            data-figure
            data-teapot
            className="absolute top-0 right-0 w-24 bg-paper md:static md:col-span-3 md:col-start-10 md:w-full md:self-start"
          >
            <img
              data-ink
              src={invitation.teapot.src}
              width={invitation.teapot.width}
              height={invitation.teapot.height}
              alt={invitation.teapot.alt}
              loading="lazy"
              decoding="async"
              className="ink-reveal h-auto w-full mix-blend-multiply"
            />
          </figure>
          <p
            data-head-reveal
            className="mt-8 max-w-[34ch] font-serif text-2xl leading-snug italic text-ink md:col-span-5 md:col-start-1 md:mt-10 md:text-3xl"
          >
            {invitation.text}
          </p>
        </header>

        <div className="mt-[10vh] md:mt-[14vh] md:grid md:grid-cols-12 md:items-end md:gap-x-6">
          <figure data-figure data-map className="relative -mx-6 bg-paper md:col-span-8 md:mx-0">
            <img
              data-ink
              src={invitation.map.src}
              width={invitation.map.width}
              height={invitation.map.height}
              alt={invitation.map.alt}
              loading="lazy"
              decoding="async"
              className="ink-reveal h-auto w-full mix-blend-multiply contrast-[1.03]"
            />
            {/* centre du point rouge peint sur plan-bordeaux.webp (1800×1163) : ≈ (715, 715) */}
            <span data-pin aria-hidden="true" className="pointer-events-none absolute top-[61.5%] left-[39.7%]">
              <span className="absolute top-0 left-0 size-10 rounded-full border-[1.5px] border-vermilion motion-safe:animate-[seal-ripple_2.8s_ease-out_infinite] md:size-14" />
              <span className="absolute top-0 left-0 size-10 rounded-full border border-vermilion/60 motion-safe:animate-[seal-ripple_2.8s_ease-out_1.4s_infinite] md:size-14" />
            </span>
          </figure>

          <div data-infos className="mt-12 md:col-span-3 md:col-start-10 md:mt-0 md:pb-[4vh]">
            <dl className="space-y-8">
              <div data-info className="border-t border-cobalt/15 pt-4">
                <dt className="font-sans text-[11px] font-semibold uppercase tracking-[0.26em] text-ink-muted md:text-xs">
                  {invitation.addressLabel}
                </dt>
                <dd className="mt-3">
                  <address className="font-serif text-2xl leading-snug not-italic text-ink md:text-[1.625rem]">
                    {invitation.address.street}
                    <br />
                    {invitation.address.city}
                  </address>
                </dd>
              </div>
              <div data-info className="border-t border-cobalt/15 pt-4">
                <dt className="font-sans text-[11px] font-semibold uppercase tracking-[0.26em] text-ink-muted md:text-xs">
                  {invitation.hoursLabel}
                </dt>
                <dd className="mt-3 text-base leading-[1.7] text-ink md:text-[1.0625rem]">
                  {invitation.hours.days}
                  <br />
                  <span className="text-ink-soft tabular-nums">{invitation.hours.slots}</span>
                </dd>
              </div>
            </dl>

            <div className="mt-10 flex flex-col gap-5">
              <a
                data-info
                href={invitation.primaryCta.href}
                className="group inline-flex items-center justify-between gap-6 bg-cobalt px-6 py-4 font-sans text-xs font-semibold uppercase tracking-[0.24em] text-paper transition-colors duration-500 hover:bg-night focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion md:text-sm"
              >
                {invitation.primaryCta.label}
                <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">
                  →
                </span>
              </a>
              <a
                data-info
                href={invitation.secondaryCta.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative self-start py-1 font-sans text-xs font-semibold uppercase tracking-[0.24em] text-cobalt md:text-sm"
              >
                {invitation.secondaryCta.label}
                <span aria-hidden="true"> ↗</span>
                <span className="sr-only"> (nouvel onglet)</span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-px origin-left bg-cobalt/30 transition-colors duration-500 group-hover:bg-vermilion"
                />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Signature de fin : le nom de la maison à pleine largeur (le mot mesure ≈ 4,6 em : taille = largeur utile / 4,7) */}
      <div className="mt-[16vh] border-t border-cobalt/15 md:mt-[22vh]">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <p className="flex flex-col gap-2 py-6 font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-ink-soft md:flex-row md:items-center md:justify-between md:text-xs">
            <span>{invitation.closing}</span>
            <span>
              {invitation.address.street} · {invitation.address.city}
            </span>
          </p>
          <p
            data-wordmark
            aria-hidden="true"
            className="-mb-[0.1em] overflow-hidden text-center font-serif text-[calc((100vw-3rem)/4.7)] leading-[0.9] md:text-[calc((min(100vw,1440px)-6rem)/4.7)] font-medium tracking-[-0.03em] whitespace-nowrap text-cobalt"
          >
            {[...hero.title].map((char, i) => (
              <span key={i} data-wordmark-char className="inline-block">
                {char}
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  )
}
