import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { hero, nav } from '../../data/content'
import { lockScroll, unlockScroll } from '../../lib/scroll'

/** Le vol (5 s, générée par scripts/prepare-intro.mjs) et sa dernière image, visuel fixe du hero. */
const VIDEO_URL = '/intro/vol.mp4'
const STILL_URL = '/intro/hero.webp'
/** Réseau trop lent ou lecture auto bloquée (iOS économie d'énergie) : passé ce délai sans lecture, on atterrit. */
const READY_TIMEOUT_MS = 3000
/** Part du vol à laquelle le hero (titre, repère, CTA) et la navigation apparaissent. */
const REVEAL_AT = 0.7
const fitEase = gsap.parseEase('power2.inOut')

/**
 * Acte 1 — intro auto-play puis hero fixe d'un écran (100svh).
 * L'hirondelle vole des monts du Hunan jusqu'à la devanture (~5 s, scroll verrouillé, bouton « Passer »),
 * la dernière image reste en place et devient le visuel du hero. Joue à chaque chargement de la home ;
 * en mouvement réduit ou sur un lien profond (#ancre), on arrive directement sur la devanture.
 * La vidéo est dessinée dans le canvas (cadrage, bords fondus) ; tout se cale sur son currentTime.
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
  const videoRef = useRef<HTMLVideoElement>(null)
  const skipRef = useRef<() => void>(() => {})
  const [introRunning, setIntroRunning] = useState(playIntro)

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    const ctx2d = canvas?.getContext('2d')
    if (!section || !canvas || !ctx2d) return

    // fit : 0 = cadrage d'ouverture, 1 = cadrage final du hero
    const state = { fit: playIntro ? 0 : 1 }
    let source: HTMLVideoElement | HTMLImageElement | null = null
    let cancelled = false

    const render = () => {
      if (!source) return
      const iw = source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth
      const ih = source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight
      if (!iw || !ih) return

      const { width: cw, height: ch } = canvas
      // object-contain ; pendant le vol le cadrage glisse vers la devanture (centrée à ~54 % de la vidéo).
      // Portrait : ×1.5 (l'oiseau traverse tout le cadre, un plan plus serré le perdrait), centré sous le titre.
      // Paysage : recule à ×0.75 et se décale à droite pour laisser la colonne du titre libre.
      const portrait = cw < ch
      const f = state.fit
      const boost = portrait ? 1.5 : 1 - 0.25 * f
      const s = Math.min(cw / iw, ch / ih) * boost
      const dw = iw * s
      const dh = ih * s
      const dx = cw * (portrait ? 0.5 : 0.5 + 0.1 * f) - (0.5 + 0.04 * f) * dw
      const dy = portrait ? ch * (0.39 + 0.25 * f) - dh / 2 : (ch - dh) / 2

      ctx2d.clearRect(0, 0, cw, ch)
      ctx2d.drawImage(source, dx, dy, dw, dh)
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

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      render()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    const ctx = gsap.context(() => {}, section)

    // L'image fixe du hero devient la source dès l'atterrissage (d'emblée sans intro)
    let landed = !playIntro
    const still = new Image()
    still.src = STILL_URL
    still
      .decode()
      .then(() => {
        if (cancelled || !landed) return
        source = still
        render()
      })
      .catch(() => {})

    // Pas d'intro (mouvement réduit, lien profond) : seule la devanture est chargée, le hero est en place
    const video = videoRef.current
    if (!playIntro || !video) {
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

    let revealed = false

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

    // Calé sur la vidéo, pas sur l'horloge : si elle bufferise, le cadrage et le titre l'attendent
    const tick = () => {
      const p = video.duration ? video.currentTime / video.duration : 0
      // le cadrage glisse vers celui du hero et s'arrête quand le titre apparaît (sinon la devanture frôle le titre)
      state.fit = fitEase(gsap.utils.clamp(0, 1, (p - (REVEAL_AT - 0.4)) / 0.4))
      render()
      if (p >= REVEAL_AT) reveal(1)
    }

    // Atterrissage (fin du vol, « Passer » ou lecture impossible) : image fixe, hero visible, scroll rendu
    const land = () => {
      // cancelled : le nettoyage (StrictMode) interrompt play(), ce rejet ne doit pas faire atterrir le montage suivant
      if (landed || cancelled) return
      landed = true
      window.clearTimeout(timer)
      gsap.ticker.remove(tick)
      video.pause()
      if (still.complete && still.naturalWidth) source = still // sinon la vidéo reste, l'image la remplacera au décodage
      state.fit = 1
      render()
      reveal(0.5)
      unlockScroll()
      setIntroRunning(false)
    }
    skipRef.current = land
    const timer = window.setTimeout(land, READY_TIMEOUT_MS)

    const onFirstFrame = () => {
      if (landed || cancelled) return
      source = video
      render()
    }
    video.addEventListener('loadeddata', onFirstFrame)
    video.addEventListener('ended', land)
    video.muted = true // propriété exigée par la lecture auto (iOS), l'attribut React ne suffit pas
    video.preload = 'auto'
    video.src = VIDEO_URL
    video
      .play()
      .then(() => {
        if (landed || cancelled) return
        window.clearTimeout(timer)
        gsap.ticker.add(tick)
      })
      .catch(land) // lecture auto refusée (économie d'énergie iOS…) : on atterrit

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      gsap.ticker.remove(tick)
      video.removeEventListener('loadeddata', onFirstFrame)
      video.removeEventListener('ended', land)
      video.pause()
      video.removeAttribute('src')
      video.load()
      observer.disconnect()
      ctx.revert()
      skipRef.current = () => {}
      if (!landed) unlockScroll() // démontage en plein vol (StrictMode) : ne jamais laisser la page figée
    }
  }, [playIntro, onReveal])

  // masqué jusqu'à la révélation quand l'intro joue ; GSAP l'affiche (autoAlpha) à REVEAL_AT du vol
  const hidden = playIntro ? 'invisible opacity-0' : ''

  return (
    <section ref={sectionRef} className="vignette h-svh overflow-hidden bg-paper" aria-labelledby="hero-title">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full mix-blend-multiply" aria-hidden="true" />
      {/* source du vol, dessinée dans le canvas ; dans le DOM (invisible) pour la lecture auto sur iOS */}
      <video ref={videoRef} muted playsInline preload="none" aria-hidden="true" className="pointer-events-none absolute size-px opacity-0" />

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
          className={`mt-3 max-w-[26ch] font-serif text-xl font-medium italic leading-snug text-cobalt mist-wash md:max-w-[17ch] md:text-3xl ${hidden}`}
        >
          {/* desktop : la promesse sur sa propre ligne, le bloc reste étroit et ne touche jamais la devanture */}
          <span className="md:block">{hero.headline}.</span> {hero.subtitle}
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

      {/* 湘辣诱惑 : le nom peint sur la devanture, en colonne à droite, sceau vermillon 燕 (l'hirondelle) au pied */}
      <div
        data-reveal
        className={`absolute top-24 right-6 flex flex-col items-center gap-3 md:top-[max(14vh,7rem)] md:right-12 md:gap-4 lg:right-[max(3rem,calc((100vw-1440px)/2+3rem))] ${hidden}`}
      >
        <p className="font-cn text-[1.75rem] leading-[1.15] font-bold tracking-[0.12em] text-night [writing-mode:vertical-rl] md:text-[clamp(2.5rem,4.2vw,4.25rem)]">
          <span lang="zh-Hans">{hero.cnName.text}</span>
          <span className="sr-only">
            {' '}
            ({hero.cnName.pinyin} — {hero.cnName.fr})
          </span>
        </p>
        <span
          aria-hidden="true"
          lang="zh-Hans"
          className="grid size-7 place-items-center bg-vermilion font-cn text-sm font-bold text-paper md:size-9 md:text-base"
        >
          燕
        </span>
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
