import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { contact, invitation } from '../../data/content'
import { InkTitle } from '../InkTitle'

const ctaClass =
  'group inline-flex min-h-14 items-center justify-between gap-6 px-6 py-3 font-caps text-lg font-semibold tracking-[0.01em] transition-[background-color,border-color,scale] duration-300 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper'

/** Action principale : sur le fond cobalt, le bouton s'inverse en aplat porcelaine. */
const primaryClass = `${ctaClass} bg-paper text-cobalt hover:bg-white`
const secondaryClass = `${ctaClass} border border-paper/40 text-paper hover:border-paper hover:bg-paper/10`

const labelClass = 'font-caps text-lg font-semibold tracking-[0.01em] text-paper/80 md:text-lg'

/**
 * Acte 5 — l'invitation, peinte du cobalt de la façade : le plan shui-mo se dépose à l'encre dans un encart
 * papier (le multiply exige du papier dessous), infos pratiques et boutons francs à côté.
 * Fin sur l'adresse : le nom est déjà sur l'enseigne peinte et dans le header.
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

      // le plan « coule » sur le papier, une fois, au temps : une information ne reste jamais à moitié peinte
      gsap.utils.toArray<HTMLElement>('[data-figure]').forEach((figure) => {
        gsap.fromTo(
          figure.querySelector('[data-ink]'),
          { '--ink': '0%' },
          { '--ink': '420%', duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: figure, start: 'top 80%' } },
        )
      })

      gsap.from('[data-info]', {
        autoAlpha: 0,
        y: 16,
        duration: 0.6,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: '[data-infos]', start: 'top 85%' },
      })
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <footer ref={rootRef} id="reserver" aria-labelledby="reserver-title" className="relative overflow-hidden bg-cobalt pt-[12vh] text-paper md:pt-[14vh]">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <header data-head className="relative md:grid md:grid-cols-12 md:gap-x-6">
          <div className="md:col-span-8">
            <p data-head-reveal className={labelClass}>
              {invitation.eyebrow}
            </p>
            <h2
              id="reserver-title"
              className="mt-5 max-w-[18ch] font-serif text-[clamp(2.5rem,4.2vw,4rem)] leading-[1] text-balance text-paper"
            >
              <InkTitle text={invitation.title} />
            </h2>
          </div>
          <p
            data-head-reveal
            className="mt-8 max-w-[34ch] text-2xl leading-snug font-serif italic text-paper/85 md:col-span-5 md:col-start-1 md:mt-10 md:text-3xl"
          >
            {invitation.text}
          </p>
        </header>

        <div id="acces" className="mt-10 md:mt-[8vh] md:grid md:grid-cols-12 md:items-end md:gap-x-6">
          <figure data-figure data-map className="relative bg-paper p-2 md:col-span-7 md:p-3">
            <a
              href={contact.mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper"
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
              {/* sous le plan, jamais sur les traits de la carte */}
              <span className="mt-2 block border-t border-cobalt/15 pt-2 text-right font-caps text-lg font-semibold tracking-[0.01em] text-cobalt">
                <span className="underline decoration-cobalt/35 decoration-1 underline-offset-[6px] transition-[text-decoration-color] duration-300 group-hover:decoration-cobalt">
                  {invitation.mapLabel}
                </span>
                <span aria-hidden="true"> ↗</span>
                <span className="sr-only"> (nouvel onglet)</span>
              </span>
            </a>
          </figure>

          <div data-infos className="mt-12 md:col-span-4 md:col-start-9 md:mt-0 md:pb-[4vh]">
            <dl className="space-y-6 text-lg md:text-xl">
              <div data-info className="border-t border-paper/15 pt-4">
                <dt className={labelClass}>{invitation.addressLabel}</dt>
                <dd className="mt-3">
                  <address className="text-2xl leading-snug not-italic text-paper md:text-[1.625rem]">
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
                      <span className="text-right whitespace-nowrap text-paper/80 tabular-nums">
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

            {/* boutons francs : appeler (tel:) dès qu'un numéro existe, sinon l'itinéraire devient l'action principale */}
            <div className="mt-10 flex flex-col gap-3">
              {contact.phone && (
                <a data-info href={`tel:${contact.phone.tel}`} className={primaryClass}>
                  <span>
                    {invitation.callCta}
                    <span className="block text-base font-normal tracking-normal tabular-nums">{contact.phone.display}</span>
                  </span>
                  <span aria-hidden="true">→</span>
                </a>
              )}
              <a
                data-info
                href={invitation.secondaryCta.href}
                target="_blank"
                rel="noopener noreferrer"
                className={contact.phone ? secondaryClass : primaryClass}
              >
                {invitation.secondaryCta.label}
                <span aria-hidden="true">↗</span>
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* fin sur l'adresse ; pb : la barre d'action mobile est masquée ici, rien ne recouvre la dernière ligne */}
      <div className="mt-[12vh] border-t border-paper/15">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-6 py-6 font-caps text-lg font-semibold tracking-[0.01em] text-paper/80 md:flex-row md:items-center md:justify-between md:px-12">
          <span>{invitation.closing}</span>
          <span>
            {invitation.address.street} · {invitation.address.city}
          </span>
        </div>
      </div>
    </footer>
  )
}
