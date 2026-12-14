import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { hero, nav } from '../../data/content'
import { lockScroll, unlockScroll } from '../../lib/scroll'

type Sequence = { path: string; count: number }

const DESKTOP: Sequence = { path: '/frames/desktop', count: 120 }
const MOBILE: Sequence = { path: '/frames/mobile', count: 60 }
/** Durée du vol complet, en secondes. */
const INTRO_DURATION = 2.6
/** Frames chargées avant de lancer le vol (le reste se charge pendant qu'il joue). */
const READY_FRAMES = 15
/** Réseau trop lent : passé ce délai sans les premières frames, on atterrit directement. */
const READY_TIMEOUT_MS = 3000
/** Part du vol à laquelle le hero (titre, repère, CTA) et la navigation apparaissent. */
const REVEAL_AT = 0.85

const frameUrl = (seq: Sequence, i: number) =>
  `${seq.path}/frame_${String(i + 1).padStart(3, '0')}.webp`

/**
 * Acte 1 — intro auto-play puis hero fixe d'un écran (100svh).
 * L'hirondelle vole des monts du Hunan jusqu'à la devanture (~2,6 s, scroll verrouillé, bouton « Passer »),
 * la dernière frame reste en place et devient le visuel du hero. Joue à chaque chargement de la home ;
 * en mouvement réduit ou sur un lien profond (#ancre), on arrive directement sur la devanture.
 */
export function Act1HeroCanvas({
  playIntro,
  onReveal,
  onOpenMenu,
}: {
  playIntro: boolean
  /** Appelé quand le hero se révèle : le header apparaît en même temps. */
  onReveal: () => void
  onOpenMenu: () => void
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const skipRef = useRef<() => void>(() => {})
  const [introRunning, setIntroRunning] = useState(playIntro)

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    const ctx2d = canvas?.getContext('2d')
    if (!section || !canvas || !ctx2d) return

    // shortcut: la séquence est choisie au montage, pas au resize ; recharger la page si on franchit 768px
    const seq = window.innerWidth < 768 ? MOBILE : DESKTOP
    const last = seq.count - 1
    const images: (HTMLImageElement | undefined)[] = new Array(seq.count)
    // fit : 0 = plan serré d'ouverture (portrait), 1 = cadrage final du hero
    const state = { frame: playIntro ? 0 : last, fit: playIntro ? 0 : 1 }
    let cancelled = false

    const render = () => {
      let i = Math.round(state.frame)
      while (i > 0 && !images[i]) i-- // frame pas encore chargée : on garde la plus proche avant
      const img = images[i]
      if (!img) return

      const { width: cw, height: ch } = canvas
      // object-contain ; en portrait la scène s'ouvre en plan serré sur l'oiseau (×3, cadré à gauche, en haut)
      // puis recule à ×1.5, centrée sous le titre — seuls les bords de papier vide sortent du cadre
      const portrait = cw < ch
      const f = state.fit
      const boost = portrait ? 3 - 1.5 * f : 1
      const s = Math.min(cw / img.naturalWidth, ch / img.naturalHeight) * boost
      const dw = img.naturalWidth * s
      const dh = img.naturalHeight * s
      const dx = portrait ? cw / 2 - (0.3 + 0.2 * f) * dw : (cw - dw) / 2
      const dy = portrait ? ch * (0.39 + 0.25 * f) - dh / 2 : (ch - dh) / 2

      ctx2d.clearRect(0, 0, cw, ch)
      ctx2d.drawImage(img, dx, dy, dw, dh)
      feather(dx, dy, dw, dh)
    }

    // Bords de l'image fondus au blanc : sous mix-blend-multiply, le blanc devient le papier
    const feather = (x: number, y: number, w: number, h: number) => {
      const edges: [number, number, number, number, number, number, number, number][] = [
        [x, y, x, y + h * 0.14, x, y, w, h * 0.14],
        [x, y + h, x, y + h * 0.8, x, y + h * 0.8, w, h * 0.2],
        [x, y, x + w * 0.08, y, x, y, w * 0.08, h],
        [x + w, y, x + w * 0.92, y, x + w * 0.92, y, w * 0.08, h],
      ]
      for (const [x0, y0, x1, y1, rx, ry, rw, rh] of edges) {
        const g = ctx2d.createLinearGradient(x0, y0, x1, y1)
        g.addColorStop(0, '#fff')
        g.addColorStop(1, 'rgb(255 255 255 / 0)')
        ctx2d.fillStyle = g
        ctx2d.fillRect(rx, ry, rw, rh)
      }
    }

    const load = (i: number) =>
      new Promise<void>((resolve) => {
        const img = new Image()
        img.src = frameUrl(seq, i)
        img
          .decode()
          .then(() => {
            if (cancelled) return
            images[i] = img
            render()
          })
          .catch(() => {})
          .finally(resolve)
      })

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      render()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    const ctx = gsap.context(() => {}, section)

    // Pas d'intro (déjà vue, mouvement réduit) : seule la devanture est chargée, le hero est en place
    if (!playIntro) {
      void load(last)
      return () => {
        cancelled = true
        observer.disconnect()
        ctx.revert()
      }
    }

    // l'intro part toujours du haut : pas de restauration de la position au rechargement
    history.scrollRestoration = 'manual'
    lockScroll()
    window.scrollTo(0, 0)

    let tl: gsap.core.Timeline | null = null
    let revealed = false
    let landed = false

    const reveal = (duration: number) => {
      if (revealed) return
      revealed = true
      onReveal()
      ctx.add(() => {
        gsap.fromTo(
          '[data-reveal]',
          { autoAlpha: 0, y: 14 },
          { autoAlpha: 1, y: 0, duration, ease: 'power2.out', stagger: duration / 10 },
        )
      })
    }

    // Atterrissage (fin du vol ou « Passer ») : dernière frame, hero visible, scroll rendu
    const land = () => {
      if (landed) return
      landed = true
      window.clearTimeout(timer)
      tl?.kill()
      state.frame = last
      state.fit = 1
      render()
      reveal(0.5)
      unlockScroll()
      setIntroRunning(false)
    }
    skipRef.current = land

    const start = () => {
      if (tl || landed || cancelled) return
      window.clearTimeout(timer)
      ctx.add(() => {
        tl = gsap
          .timeline({ onComplete: land })
          .to(state, { frame: last, duration: INTRO_DURATION, ease: 'power1.inOut', onUpdate: render }, 0)
          // portrait : le plan serré sur l'oiseau recule pendant la seconde moitié du vol
          .to(state, { fit: 1, duration: INTRO_DURATION * 0.4, ease: 'power2.inOut', onUpdate: render }, INTRO_DURATION * 0.45)
          .call(() => reveal(1), undefined, INTRO_DURATION * REVEAL_AT)
      })
    }
    const timer = window.setTimeout(land, READY_TIMEOUT_MS)

    const ready = () => images.slice(0, Math.min(READY_FRAMES, seq.count)).every(Boolean)
    const loadAndCheck = (i: number) => load(i).then(() => ready() && start())

    // LCP : la première frame d'abord, puis la devanture (l'atterrissage est garanti), puis le vol dans l'ordre
    void load(0).then(() => {
      if (cancelled) return
      void load(last)
      for (let i = 1; i < last; i++) void loadAndCheck(i)
    })

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      observer.disconnect()
      ctx.revert()
      skipRef.current = () => {}
      if (!landed) unlockScroll() // démontage en plein vol (StrictMode) : ne jamais laisser la page figée
    }
  }, [playIntro, onReveal])

  // masqué jusqu'à la révélation quand l'intro joue ; GSAP l'affiche (autoAlpha) à ~85 % du vol
  const hidden = playIntro ? 'invisible opacity-0' : ''

  return (
    <section ref={sectionRef} className="relative h-svh overflow-hidden bg-paper" aria-labelledby="hero-title">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full mix-blend-multiply" aria-hidden="true" />

      <div className="relative mx-auto max-w-[1440px] px-6 pt-24 md:px-12 md:pt-[max(8vh,6.5rem)]">
        {/* 湘 : abréviation officielle du Hunan, posée comme un sceau */}
        <span
          data-reveal
          aria-hidden="true"
          className={`grid size-9 place-items-center bg-cobalt font-cn text-lg font-bold text-paper md:size-11 md:text-xl ${hidden}`}
        >
          湘
        </span>
        <h1
          id="hero-title"
          data-reveal
          className={`mt-4 font-serif text-[clamp(3.25rem,6.4vw,6.5rem)] leading-[0.92] font-medium tracking-[-0.02em] text-cobalt md:mt-5 ${hidden}`}
        >
          {hero.title}
        </h1>
        <p
          data-reveal
          className={`mt-3 max-w-[26ch] font-serif text-xl font-medium italic leading-snug text-cobalt mist-wash md:w-fit md:max-w-none md:text-3xl ${hidden}`}
        >
          {hero.headline}. {hero.subtitle}
        </p>
        <div data-reveal className={`mt-6 flex items-center gap-2 md:mt-8 md:gap-4 ${hidden}`}>
          {/* angles droits, comme l'enseigne émaillée de la devanture */}
          <a
            href={nav.reserveHref}
            className="inline-flex h-12 items-center bg-cobalt px-6 font-caps text-lg font-semibold tracking-[0.04em] text-paper transition-[background-color,scale] duration-300 hover:bg-night active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
          >
            {nav.reserveLabel}
          </a>
          <button
            type="button"
            onClick={onOpenMenu}
            className="group inline-flex h-12 cursor-pointer items-center px-4 font-caps text-lg font-semibold tracking-[0.04em] text-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
          >
            <span className="underline decoration-cobalt/35 decoration-1 underline-offset-[6px] transition-[text-decoration-color] duration-300 group-hover:decoration-cobalt">
              {nav.menuLabel}
            </span>
          </button>
        </div>
      </div>

      {/* repère rassurant, au pied de la devanture */}
      <ul
        data-reveal
        className={`absolute inset-x-0 bottom-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-6 font-caps text-base font-bold tracking-[0.04em] text-cobalt mist-wash md:bottom-7 md:text-xl ${hidden}`}
      >
        {hero.facts.map((fact, i) => (
          <li key={fact} className="flex items-center gap-3 max-md:first:basis-full max-md:first:justify-center">
            {i > 0 && <span aria-hidden="true" className={`size-1 rounded-full bg-cobalt/50 ${i === 1 ? 'max-md:hidden' : ''}`} />}
            {fact}
          </li>
        ))}
      </ul>

      {introRunning && (
        <button
          type="button"
          onClick={() => skipRef.current()}
          className="absolute right-4 bottom-4 z-10 inline-flex h-11 cursor-pointer items-center px-3 font-caps text-base font-semibold tracking-[0.04em] text-cobalt/70 transition-colors duration-300 hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt md:right-8 md:bottom-6"
        >
          {hero.skipLabel}
        </button>
      )}
    </section>
  )
}
