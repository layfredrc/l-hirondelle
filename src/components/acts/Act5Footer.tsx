import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { contact, hero, invitation } from '../../data/content'
import { InkTitle } from '../InkTitle'

const ctaClass =
  'group inline-flex min-h-14 items-center justify-between gap-6 px-6 py-3 font-caps text-base font-semibold tracking-[0.04em] transition-[background-color,border-color,scale] duration-300 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion md:text-lg'

const labelClass = 'font-caps text-base font-semibold tracking-[0.04em] text-paper/70 md:text-lg'

/**
 * Acte 5 — l'invitation, sur bleu encre nuit : le plan shui-mo se dépose à l'encre dans un encart
 * papier (le multiply exige du papier dessous), infos pratiques et boutons francs à côté.
 * Fin sur le nom de la maison, en grand, comme un sceau au bas de la page.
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
    <footer ref={rootRef} id="reserver" aria-labelledby="reserver-title" className="relative overflow-hidden bg-night pt-[10vh] text-paper md:pt-[14vh]">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <header data-head className="relative md:grid md:grid-cols-12 md:gap-x-6">
          <div className="md:col-span-8">
            <p data-head-reveal className={labelClass}>
              {invitation.eyebrow}
            </p>
            <h2
              id="reserver-title"
              className="mt-6 max-w-[14ch] font-serif text-[clamp(2.75rem,6.4vw,6.5rem)] leading-[0.95] font-medium tracking-[-0.02em] text-paper"
            >
              <InkTitle text={invitation.title} />
            </h2>
          </div>
          <p
            data-head-reveal
            className="mt-8 max-w-[34ch] font-serif text-2xl leading-snug italic text-paper/85 md:col-span-5 md:col-start-1 md:mt-10 md:text-3xl"
          >
            {invitation.text}
          </p>
        </header>

        <div id="acces" className="mt-10 md:mt-[8vh] md:grid md:grid-cols-12 md:items-end md:gap-x-6">
          <figure data-figure data-map className="relative bg-paper p-2 md:col-span-8 md:p-3">
            <a
              href={contact.mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion"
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
              <span className="absolute right-4 bottom-3 font-caps text-base font-semibold tracking-[0.04em] text-cobalt md:right-4 md:bottom-4 md:text-lg">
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
              <div data-info className="border-t border-paper/15 pt-4">
                <dt className={labelClass}>{invitation.addressLabel}</dt>
                <dd className="mt-3">
                  <address className="font-serif text-2xl leading-snug not-italic text-paper md:text-[1.625rem]">
                    {invitation.address.street}
                    <br />
                    {invitation.address.city}
                  </address>
                </dd>
              </div>
              <div data-info className="border-t border-paper/15 pt-4">
                <dt className={labelClass}>{invitation.hoursLabel}</dt>
                <dd className="mt-3 space-y-2">
                  {invitation.hours.map((row) => (
                    <div key={row.days} className="flex items-baseline justify-between gap-4 text-paper">
                      <span className="font-medium">{row.days}</span>
                      <span className="text-right text-paper/75 tabular-nums">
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
              <div data-info className="border-t border-paper/15 pt-4">
                <dt className={labelClass}>{invitation.accessLabel}</dt>
                <dd className="mt-3 space-y-1 text-paper">
                  {invitation.access.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </dd>
              </div>
            </dl>

            {/* boutons francs : appeler (tel:) et itinéraire */}
            <div className="mt-10 flex flex-col gap-3">
              {contact.phone ? (
                <a data-info href={`tel:${contact.phone.tel}`} className={`${ctaClass} bg-paper text-night hover:bg-white`}>
                  <span>
                    {invitation.callCta}
                    <span className="block font-serif text-base font-normal tracking-normal tabular-nums">{contact.phone.display}</span>
                  </span>
                  <span aria-hidden="true">→</span>
                </a>
              ) : (
                // TODO(client) : sans numéro, le bouton reste affiché mais inactif
                <p data-info className={`${ctaClass} cursor-not-allowed bg-paper/80 text-night`}>
                  <span>
                    {invitation.callCta}
                    <span className="block font-serif text-base font-normal tracking-normal">{invitation.phoneMissing}</span>
                  </span>
                </p>
              )}
              <a
                data-info
                href={invitation.secondaryCta.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`${ctaClass} border border-paper/40 text-paper hover:border-paper hover:bg-paper/10`}
              >
                {invitation.secondaryCta.label}
                <span aria-hidden="true">↗</span>
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Signature de fin : le nom de la maison à pleine largeur (le mot mesure ≈ 4,6 em : taille = largeur utile / 4,7) */}
      <div className="mt-[10vh] border-t border-paper/15 md:mt-[12vh]">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div className="flex flex-col gap-2 py-6 font-caps text-base font-semibold tracking-[0.04em] text-paper/70 md:flex-row md:items-center md:justify-between md:text-lg">
            <span>{invitation.closing}</span>
            <span>
              {invitation.address.street} · {invitation.address.city}
            </span>
          </div>
          <p
            data-wordmark
            aria-hidden="true"
            className="-mb-[0.1em] overflow-hidden text-center font-serif text-[calc((100vw-3rem)/4.7)] leading-[0.9] md:text-[calc((min(100vw,1440px)-6rem)/4.7)] font-medium tracking-[-0.03em] whitespace-nowrap text-paper"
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
