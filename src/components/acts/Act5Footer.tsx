import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { contact, hero, invitation } from '../../data/content'
import { InkTitle } from '../InkTitle'

const labelClass = 'font-caps text-base font-semibold tracking-[0.04em] text-ink-muted md:text-lg'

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
    <footer ref={rootRef} id="reserver" aria-labelledby="reserver-title" className="relative overflow-hidden pt-[10vh] md:pt-[14vh]">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <header data-head className="relative md:grid md:grid-cols-12 md:gap-x-6">
          <div className="md:col-span-8">
            <p data-head-reveal className="font-caps text-base font-semibold tracking-[0.04em] text-ink-muted md:text-lg">
              {invitation.eyebrow}
            </p>
            <h2
              id="reserver-title"
              className="mt-6 max-w-[14ch] font-serif text-[clamp(2.75rem,6.4vw,6.5rem)] leading-[0.95] font-medium tracking-[-0.02em] text-cobalt"
            >
              <InkTitle text={invitation.title} />
            </h2>
          </div>
          <p
            data-head-reveal
            className="mt-8 max-w-[34ch] font-serif text-2xl leading-snug italic text-ink md:col-span-5 md:col-start-1 md:mt-10 md:text-3xl"
          >
            {invitation.text}
          </p>
        </header>

        <div id="acces" className="mt-10 md:mt-[8vh] md:grid md:grid-cols-12 md:items-end md:gap-x-6">
          <figure data-figure data-map className="relative -mx-6 bg-paper md:col-span-8 md:mx-0">
            <a
              href={contact.mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion"
            >
              <img
                data-ink
                src={invitation.map.src}
                width={invitation.map.width}
                height={invitation.map.height}
                alt={invitation.map.alt}
                loading="lazy"
                decoding="async"
                className="ink-reveal h-auto w-full mix-blend-multiply contrast-[1.03] transition-[scale] duration-700 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
              />
              <span className="absolute right-6 bottom-3 font-caps text-base font-semibold tracking-[0.04em] text-cobalt md:right-4 md:bottom-4 md:text-lg">
                {invitation.mapLabel}
                <span aria-hidden="true"> ↗</span>
                <span className="sr-only"> (nouvel onglet)</span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-1 h-px origin-left scale-x-0 bg-cobalt transition-transform duration-500 group-hover:scale-x-100"
                />
              </span>
            </a>
          </figure>

          <div data-infos className="mt-12 md:col-span-3 md:col-start-10 md:mt-0 md:pb-[4vh]">
            <dl className="space-y-6 text-lg md:text-xl">
              <div data-info className="border-t border-cobalt/15 pt-4">
                <dt className={labelClass}>{invitation.addressLabel}</dt>
                <dd className="mt-3">
                  <address className="font-serif text-2xl leading-snug not-italic text-ink md:text-[1.625rem]">
                    {invitation.address.street}
                    <br />
                    {invitation.address.city}
                  </address>
                </dd>
              </div>
              <div data-info className="border-t border-cobalt/15 pt-4">
                <dt className={labelClass}>{invitation.hoursLabel}</dt>
                <dd className="mt-3 space-y-2">
                  {invitation.hours.map((row) => (
                    <div key={row.days} className="flex items-baseline justify-between gap-4 text-ink">
                      <span className="font-medium">{row.days}</span>
                      <span className="text-right text-ink-soft tabular-nums">
                        {row.slots.map((slot) => (
                          <span key={slot} className="block">
                            {slot}
                          </span>
                        ))}
                      </span>
                    </div>
                  ))}
                </dd>
              </div>
              <div data-info className="border-t border-cobalt/15 pt-4">
                <dt className={labelClass}>{invitation.phoneLabel}</dt>
                <dd className="mt-3 font-serif text-2xl text-ink tabular-nums md:text-[1.625rem]">
                  {contact.phone ? (
                    <a href={`tel:${contact.phone.tel}`} className="underline decoration-cobalt/30 underline-offset-4 transition-colors hover:decoration-vermilion">
                      {contact.phone.display}
                    </a>
                  ) : (
                    <span className="text-ink-soft">{invitation.phoneMissing}</span>
                  )}
                </dd>
              </div>
            </dl>

            <div className="mt-10 flex flex-col gap-5">
              {contact.phone && (
                <a
                  data-info
                  href={invitation.primaryCta.href}
                  className="group inline-flex items-center justify-between gap-6 bg-cobalt px-6 py-4 font-caps text-base font-semibold tracking-[0.04em] text-paper transition-colors duration-500 hover:bg-night focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion md:text-lg"
                >
                  {invitation.primaryCta.label}
                  <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">
                    →
                  </span>
                </a>
              )}
              <a
                data-info
                href={invitation.secondaryCta.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative self-start py-1 font-caps text-base font-semibold tracking-[0.04em] text-cobalt md:text-lg"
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
      <div className="mt-[10vh] border-t border-cobalt/15 md:mt-[12vh]">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div className="flex flex-col gap-2 py-6 font-caps text-base font-semibold tracking-[0.04em] text-ink-soft md:flex-row md:items-center md:justify-between md:text-lg">
            <span>{invitation.closing}</span>
            {/* signature de fin : la théière, le thé est déjà chaud */}
            <span data-figure className="order-first w-20 bg-paper md:order-none md:w-28">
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
            </span>
            <span>
              {invitation.address.street} · {invitation.address.city}
            </span>
          </div>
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
