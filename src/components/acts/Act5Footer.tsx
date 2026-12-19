import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { contact, invitation } from '../../data/content'
import { InkTitle } from '../InkTitle'
import { Meander } from '../Porcelain'

const ctaClass =
  'group inline-flex min-h-14 items-center justify-between gap-6 px-6 py-3 font-caps text-lg font-semibold tracking-[0.01em] transition-[background-color,border-color,scale] duration-300 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt'

/** Action principale : aplat cobalt, angles droits comme l'enseigne émaillée. */
const primaryClass = `${ctaClass} bg-cobalt text-paper hover:bg-indigo`
const secondaryClass = `${ctaClass} border border-cobalt/40 text-cobalt hover:border-cobalt hover:bg-glaze`

const labelClass = 'font-caps text-lg font-semibold tracking-[0.01em] text-ink-muted'

/**
 * Acte 5 — l'invitation, sur la glaçure : le plan shui-mo se dépose à l'encre directement sur la porcelaine,
 * l'adresse en plaque émaillée indigo, infos pratiques et boutons francs à côté.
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
    <footer ref={rootRef} id="reserver" aria-labelledby="reserver-title" className="relative overflow-hidden pt-[8vh] text-cobalt md:pt-[10vh]">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        {/* bord de plat 回纹 : on passe de la table à la porte */}
        <Meander className="mb-[8vh] text-cobalt/70 md:mb-[10vh]" />
        <header data-head className="relative md:grid md:grid-cols-12 md:gap-x-6">
          <div className="md:col-span-8">
            <p data-head-reveal className={labelClass}>
              {invitation.eyebrow}
            </p>
            <h2
              id="reserver-title"
              className="mt-5 max-w-[18ch] font-serif text-[clamp(2.75rem,5vw,5rem)] leading-[0.98] text-balance text-cobalt"
            >
              <InkTitle text={invitation.title} />
            </h2>
          </div>
          <p
            data-head-reveal
            className="mt-8 max-w-[34ch] text-2xl leading-snug font-serif italic text-ink-soft md:col-span-5 md:col-start-1 md:mt-10 md:text-3xl"
          >
            {invitation.text}
          </p>
        </header>

        <div id="acces" className="mt-10 md:mt-[8vh] md:grid md:grid-cols-12 md:items-end md:gap-x-6">
          <figure data-figure data-map className="relative md:col-span-7">
            <a
              href={contact.mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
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
              <span className="mt-3 block text-right font-caps text-lg font-semibold tracking-[0.01em] text-cobalt">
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
              {/* plaque émaillée : indigo à double filet, comme l'enseigne de la façade */}
              <div data-info className="bg-indigo p-6 text-paper outline-1 -outline-offset-8 outline-paper/35 md:p-8">
                <dt className="font-caps text-lg font-semibold tracking-[0.01em] text-paper/80">{invitation.addressLabel}</dt>
                <dd className="mt-3">
                  <address className="font-serif text-[1.75rem] leading-[1.15] not-italic text-paper md:text-[2rem]">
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
                      <span className="text-right whitespace-nowrap text-ink-soft tabular-nums">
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
                <dt className={labelClass}>{invitation.accessLabel}</dt>
                <dd className="mt-3 space-y-1 text-ink">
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
      <div className="mt-[12vh] bg-indigo">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-6 py-6 font-caps text-lg font-semibold tracking-[0.01em] text-paper/85 md:flex-row md:items-center md:justify-between md:px-12">
          <span>{invitation.closing}</span>
          <span>
            {invitation.address.street} · {invitation.address.city}
          </span>
        </div>
      </div>
    </footer>
  )
}
