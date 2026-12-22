import { useEffect, useRef, useState, type MouseEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { secretMenu, ui, type SecretDish } from '../../data/content'
import { locale } from '../../lib/locale'
import { SpiceGauge } from '../SpiceGauge'
import { ShowDishModal } from '../ShowDishModal'

// Dans ink-blot.png (512px), la partie pleine de la tache fait ~20 % de la taille du masque :
// pour couvrir une distance d depuis le clic, le masque doit mesurer d / 0.2.
const BLOT_SOLID_RATIO = 0.2

/**
 * Acte 4 — la Carte Secrète : on appuie sur le sceau (tampon), le bleu encre nuit envahit la page
 * depuis le point d'appui avec un bord d'encre, puis la carte des initiés se révèle.
 * `onUnlock` prévient le header (qui bascule sur le même bleu nuit) au moment où l'encre se répand.
 */
export function Act4SecretMenu({ onUnlock }: { onUnlock?: () => void }) {
  const sectionRef = useRef<HTMLElement>(null)
  const floodRef = useRef<HTMLDivElement>(null)
  const sealRef = useRef<HTMLImageElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState<SecretDish | null>(null)

  useEffect(() => () => void tlRef.current?.kill(), [])

  const unlock = (e: MouseEvent<HTMLButtonElement>) => {
    const section = sectionRef.current
    const flood = floodRef.current
    if (!section || !flood || tlRef.current) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onUnlock?.()
      return setOpen(true)
    }

    const box = section.getBoundingClientRect()
    // clavier : detail === 0, pas de coordonnées -> on part du centre du sceau
    const seal = sealRef.current!.getBoundingClientRect()
    const x = (e.detail ? e.clientX : seal.left + seal.width / 2) - box.left
    const y = (e.detail ? e.clientY : seal.top + seal.height / 2) - box.top
    const far = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y))

    gsap.set(flood, { '--x': `${x}px`, '--y': `${y}px`, '--s': '0px' })
    tlRef.current = gsap
      .timeline({ onComplete: () => setOpen(true) })
      // le tampon : on appuie, il rebondit
      .to(sealRef.current, { scale: 0.86, rotate: -3, duration: 0.14, ease: 'power2.in' })
      .to(sealRef.current, { scale: 1, rotate: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)' })
      // l'encre part du point d'appui
      .to(flood, { '--s': `${far / BLOT_SOLID_RATIO}px`, duration: 1.5, ease: 'power2.inOut' }, 0.12)
      .call(() => onUnlock?.(), undefined, 0.45) // le header vire au bleu nuit pendant que l'encre monte
      .to('[data-locked-fade]', { autoAlpha: 0, duration: 0.5, ease: 'power1.out' }, 0.35)
  }

  useEffect(() => {
    const section = sectionRef.current
    if (!open || !section) return
    titleRef.current?.focus({ preventScroll: true })
    ScrollTrigger.refresh() // la section a grandi : les déclencheurs suivants doivent se recaler
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      // opacity et non autoAlpha : visibility:hidden ferait perdre le focus au titre
      // un seul fondu à l'ouverture : l'encre a déjà fait le spectacle
      gsap.from('[data-open-reveal]', { opacity: 0, y: 24, duration: 1, ease: 'power3.out', stagger: 0.1 })
    }, section)
    return () => ctx.revert()
  }, [open])

  return (
    <section
      ref={sectionRef}
      id="carte-secrete"
      aria-labelledby={open ? 'carte-secrete-titre' : undefined}
      aria-label={open ? undefined : secretMenu.title}
      className={`overflow-hidden ${open ? 'relative bg-night text-paper' : 'relative bg-paper text-cobalt'}`}
    >
      {!open ? (
        <div className="relative flex flex-col items-center gap-6 px-6 py-24 text-center md:py-28">
          {/* l'encre passe sous le sceau : il reste posé, vermillon sur bleu nuit */}
          <div
            ref={floodRef}
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-night [--s:0px] [mask-image:url(/assets/ink-blot.png)] [mask-position:calc(var(--x)_-_var(--s)/2)_calc(var(--y)_-_var(--s)/2)] [mask-repeat:no-repeat] [mask-size:var(--s)_var(--s)]"
          />
          {/* le sceau 秘, petit, au-dessus du titre (comme un tampon sur une carte) */}
          <img
            ref={sealRef}
            src="/assets/sceau-secret.png"
            alt=""
            width={420}
            height={480}
            loading="lazy"
            decoding="async"
            className="relative w-16 md:w-20"
          />
          <h2 data-locked-fade className="relative text-[clamp(2.25rem,4.5vw,3.75rem)] leading-none uppercase text-ink">
            {secretMenu.title}
          </h2>
          <p data-locked-fade className="relative max-w-[44ch] text-ink-soft">
            {secretMenu.hook}
          </p>
          <button
            type="button"
            onClick={unlock}
            aria-label={secretMenu.sealLabel}
            data-locked-fade
            className="relative mt-4 inline-flex h-12 cursor-pointer items-center gap-3 border border-ink px-6 text-base uppercase tracking-[0.06em] text-ink transition-colors duration-300 hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            {secretMenu.open}
            <span aria-hidden="true">→</span>
          </button>
        </div>
      ) : (
        <div className="mx-auto max-w-[1440px] px-6 py-[12vh] md:px-12">
          <header className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-7">
              <h2
                ref={titleRef}
                id="carte-secrete-titre"
                tabIndex={-1}
                className="text-[clamp(2.25rem,4.5vw,3.75rem)] leading-none uppercase outline-none"
              >
                {secretMenu.title}
              </h2>
            </div>
            <div data-open-reveal className="self-end md:col-span-4 md:col-start-9">
              <p className="text-lg text-paper/80">{secretMenu.intro}</p>
              {/* mode d'emploi en salle : la phrase à retenir, mise en avant */}
              <p className="mt-5 text-2xl leading-snug md:text-3xl">
                {secretMenu.howTo}
              </p>
            </div>
          </header>

          {/* Le réflexe du Hunan : composer sa commande */}
          <aside data-open-reveal aria-label={secretMenu.reflex.label} className="mt-12 border-y border-paper/20 py-6 md:mt-16 md:grid md:grid-cols-12 md:items-baseline md:gap-8">
            <p className="flex items-center gap-3 text-base uppercase tracking-[0.06em] text-paper/75 md:col-span-4 md:text-lg">
              {secretMenu.reflex.label}
            </p>
            <p className="mt-3 max-w-[52ch] text-xl leading-snug md:col-span-8 md:mt-0 md:text-2xl">{secretMenu.reflex.text}</p>
          </aside>

          <ol className="mt-4 md:mt-6">
            {secretMenu.dishes.map((dish) => (
              <li
                key={dish.cn}
                data-secret-dish
                className="group relative grid gap-5 border-t border-paper/25 py-8 first:border-t-0 md:grid-cols-12 md:items-start md:gap-8 md:py-10"
              >
                {/* tout le plat est cliquable : ouvre « Montrer en salle » (nom en grand pour la salle) */}
                <button
                  type="button"
                  onClick={() => setShown(dish)}
                  aria-label={`${secretMenu.show.aria} ${locale === 'zh' ? dish.cn : dish.name}`}
                  className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-paper"
                />
                <p
                  lang="zh-Hans"
                  aria-hidden
                  className="font-cn text-5xl leading-none transition-colors duration-500 group-hover:text-paper/70 md:col-span-4 md:text-7xl"
                >
                  {dish.cn}
                </p>
                <div className="md:col-span-4">
                  <h3 className="text-2xl leading-tight uppercase md:text-3xl">
                    <span className="sr-only" lang="zh-Hans">
                      {dish.cn},{' '}
                    </span>
                    {/* en chinois, le nom français reste : pour les amis français à table */}
                    <span lang="fr">{dish.name}</span>
                  </h3>
                  {locale === 'fr' && <p className="mt-2 text-lg text-paper/75">{dish.pinyin}</p>}
                  <p aria-hidden="true" className="mt-4 inline-flex items-center gap-2 text-base uppercase tracking-[0.06em] text-paper/75 transition-colors duration-300 group-hover:text-paper">
                    {secretMenu.show.hint}
                    <span className="transition-transform duration-500 group-hover:translate-x-1">→</span>
                  </p>
                </div>
                <div className="flex flex-col gap-4 md:col-span-4">
                  <div className="flex min-h-9 items-center justify-between gap-6">
                    <SpiceGauge level={dish.spice} />
                    {dish.price && <p className="text-xl tabular-nums md:text-2xl">{dish.price}</p>}
                  </div>
                  <figure>
                    <figcaption className="text-base uppercase tracking-[0.06em] text-paper/75">
                      {secretMenu.wordLabel}
                    </figcaption>
                    <blockquote className="mt-2 leading-relaxed text-paper/90">{ui.quotes[0]}{dish.word}{ui.quotes[1]}</blockquote>
                  </figure>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
      <ShowDishModal dish={shown} onClose={() => setShown(null)} />
    </section>
  )
}
