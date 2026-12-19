import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { hero, invitation, nav, primaryAction } from '../../data/content'
import { lockScroll, unlockScroll } from '../../lib/scroll'
import { openStatus } from '../../lib/openStatus'

/** Le vol (5 s, générée par scripts/prepare-intro.mjs) et sa dernière image, visuel fixe du hero. */
const VIDEO_URL = '/intro/vol.mp4'
const STILL_URL = '/intro/hero.webp'
/** Réseau trop lent ou lecture auto bloquée (iOS économie d'énergie) : passé ce délai sans lecture, on atterrit. */
const READY_TIMEOUT_MS = 3000
/** Vol de 5 s joué en ~3 s : le visiteur affamé n'attend pas. */
const PLAYBACK_RATE = 1.6
/** Part du vol à laquelle le hero (titre, repère, CTA) et la navigation apparaissent. */
const REVEAL_AT = 0.7
const fitEase = gsap.parseEase('power2.inOut')

/**
 * Acte 1 — intro auto-play puis hero fixe d'un écran (100svh).
 * L'hirondelle vole des monts du Hunan jusqu'à la devanture (~3 s, bouton « Passer l'intro ») ; le premier
 * geste (molette, toucher, touche) atterrit aussitôt. La dernière image devient le visuel du hero.
 * Une fois par session ; en mouvement réduit ou sur un lien profond (#ancre), on arrive directement sur la devanture.
 * La vidéo est dessinée dans le canvas (cadrage, bords fondus) ; tout se cale sur son currentTime.
 */
export function Act1HeroCanvas({ playIntro, onOpenMenu }: { playIntro: boolean; onOpenMenu: () => void }) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const skipRef = useRef<() => void>(() => {})
  const [introRunning, setIntroRunning] = useState(playIntro)
  const [status] = useState(() => openStatus(invitation.hours))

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
      // portrait : le vol au centre de l'écran (plus de moitié basse vide), puis glisse sous le titre
      const dy = portrait ? ch * (0.5 + 0.14 * f) - dh / 2 : (ch - dh) / 2

      knockout(source, iw, ih)
      ctx2d.clearRect(0, 0, cw, ch)
      ctx2d.drawImage(work, dx, dy, dw, dh)
      feather(dx, dy, dw, dh)
    }

    // Blanc -> transparent, image par image (le H.264 n'a pas d'alpha) : même calcul que scripts/prepare-assets.mjs.
    // iOS Safari ne fusionne pas le canvas avec le papier fixe (autre calque) : le multiply seul y laissait un rectangle blanc.
    // Sous multiply (desktop) le rendu est identique à l'image opaque. L'image fixe n'est traitée qu'une fois.
    const work = document.createElement('canvas')
    const wctx = work.getContext('2d', { willReadFrequently: true })
    let knocked: HTMLImageElement | null = null
    const knockout = (src: HTMLVideoElement | HTMLImageElement, iw: number, ih: number) => {
      if (!wctx || src === knocked) return
      if (work.width !== iw || work.height !== ih) Object.assign(work, { width: iw, height: ih })
      wctx.clearRect(0, 0, iw, ih)
      wctx.drawImage(src, 0, 0)
      const frame = wctx.getImageData(0, 0, iw, ih)
      const d = frame.data
      for (let i = 0; i < d.length; i += 4) {
        const k = 255 - Math.min(d[i], d[i + 1], d[i + 2])
        const a = k < 8 ? 0 : k // < 8 : grain du papier
        const m = a ? 255 / a : 0
        d[i] = 255 - (255 - d[i]) * m
        d[i + 1] = 255 - (255 - d[i + 1]) * m
        d[i + 2] = 255 - (255 - d[i + 2]) * m
        d[i + 3] = a
      }
      wctx.putImageData(frame, 0, 0)
      knocked = src instanceof HTMLImageElement ? src : null
    }

    // Bords de l'image fondus vers le transparent (destination-out) : sous multiply, identique à l'ancien fondu au blanc
    const feather = (x: number, y: number, w: number, h: number) => {
      const edges: [number, number, number, number, number, number, number, number][] = [
        [x, y, x, y + h * 0.14, x, y, w, h * 0.14],
        [x, y + h, x, y + h * 0.8, x, y + h * 0.8, w, h * 0.2],
        [x, y, x + w * 0.08, y, x, y, w * 0.08, h],
        [x + w, y, x + w * 0.92, y, x + w * 0.92, y, w * 0.08, h],
      ]
      ctx2d.globalCompositeOperation = 'destination-out'
      for (const [x0, y0, x1, y1, rx, ry, rw, rh] of edges) {
        const g = ctx2d.createLinearGradient(x0, y0, x1, y1)
        g.addColorStop(0, '#000')
        g.addColorStop(1, 'rgb(0 0 0 / 0)')
        ctx2d.fillStyle = g
        ctx2d.fillRect(rx, ry, rw, rh)
      }
      ctx2d.globalCompositeOperation = 'source-over'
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
      gestures.forEach((g) => window.removeEventListener(g, land))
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
    // le visiteur veut descendre : on ne le retient pas
    const gestures = ['wheel', 'touchmove', 'keydown'] as const
    gestures.forEach((g) => window.addEventListener(g, land, { once: true, passive: true }))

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
    video.playbackRate = PLAYBACK_RATE
    video.defaultPlaybackRate = PLAYBACK_RATE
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
      gestures.forEach((g) => window.removeEventListener(g, land))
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
  }, [playIntro])

  // masqué jusqu'à la révélation quand l'intro joue ; GSAP l'affiche (autoAlpha) à REVEAL_AT du vol
  const hidden = playIntro ? 'invisible opacity-0' : ''

  return (
    <section ref={sectionRef} id="accueil" className="relative h-svh overflow-hidden" aria-labelledby="hero-title">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full mix-blend-multiply" aria-hidden="true" />
      <p className="sr-only">Aquarelle de la devanture bleue de L'Hirondelle au {invitation.address.street}, une hirondelle posée sur l'enseigne.</p>
      {/* source du vol, dessinée dans le canvas ; dans le DOM (invisible) pour la lecture auto sur iOS */}
      <video ref={videoRef} muted playsInline preload="none" aria-hidden="true" className="pointer-events-none absolute size-px opacity-0" />

      <div className="relative mx-auto max-w-[1440px] px-6 pt-24 max-md:pr-20 md:px-12 md:pt-[max(8vh,6.5rem)]">
        <h1
          id="hero-title"
          data-reveal
          className={`font-serif text-[clamp(3.25rem,6vw,6rem)] leading-[1.02] text-cobalt ${hidden}`}
        >
          {hero.title}
        </h1>
        <p
          data-reveal
          className={`mt-3 max-w-[26ch] text-xl font-serif italic leading-snug text-cobalt mist-wash md:max-w-[17ch] md:text-3xl ${hidden}`}
        >
          {/* desktop : la promesse sur sa propre ligne, le bloc reste étroit et ne touche jamais la devanture */}
          <span className="md:block">{hero.headline}.</span> {hero.subtitle}
        </p>
        <div data-reveal className={`mt-6 flex items-center gap-2 md:mt-8 md:gap-4 ${hidden}`}>
          {/* action principale : aplat rouge sceau, angles droits comme l'enseigne émaillée */}
          <a
            href={primaryAction.href}
            {...(primaryAction.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="inline-flex h-12 items-center bg-cobalt px-6 font-caps text-lg font-semibold tracking-[0.01em] text-paper transition-[background-color,scale] duration-300 hover:bg-night active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
          >
            {primaryAction.label}
            {primaryAction.external && <span className="sr-only"> (itinéraire, nouvel onglet)</span>}
          </a>
          <button
            type="button"
            onClick={onOpenMenu}
            className="group inline-flex h-12 cursor-pointer items-center px-4 font-caps text-lg font-semibold tracking-[0.01em] text-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
          >
            <span className="underline decoration-cobalt/35 decoration-1 underline-offset-[6px] transition-[text-decoration-color] duration-300 group-hover:decoration-cobalt">
              {nav.menuLabel}
            </span>
          </button>
        </div>
      </div>

      {/* 湘辣诱惑 : le nom peint sur la devanture, en colonne à droite, à l'encre cobalt */}
      <div
        data-reveal
        className={`absolute top-24 right-6 md:top-[max(14vh,7rem)] md:right-12 lg:right-[max(3rem,calc((100vw-1440px)/2+3rem))] ${hidden}`}
      >
        {/* w-[1.05em] = une colonne (leading) : sans largeur fixée, WebKit la calcule avec la police de repli et ne la
            recalcule pas au chargement de Ma Shan Zheng (la colonne sortait de l'écran sur iPhone) */}
        <p className="w-[1.05em] font-brush text-[2.25rem] leading-[1.05] text-cobalt [writing-mode:vertical-rl] md:text-[clamp(3rem,5vw,5rem)]">
          <span lang="zh-Hans">{hero.cnName.text}</span>
          <span className="sr-only">
            {' '}
            ({hero.cnName.pinyin} — {hero.cnName.fr})
          </span>
        </p>
      </div>

      {/* repère rassurant, au pied de la devanture : ouvert maintenant ?, adresse, prix, végé */}
      <ul
        data-reveal
        className={`absolute inset-x-0 bottom-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-6 font-caps text-base font-bold tracking-[0.01em] text-cobalt mist-wash md:bottom-7 md:text-xl ${hidden}`}
      >
        {[status, ...hero.facts].map((fact, i) => (
          <li key={fact} className="flex items-center gap-3 max-md:[&:nth-child(-n+2)]:basis-full max-md:[&:nth-child(-n+2)]:justify-center">
            {i > 0 && <span aria-hidden="true" className={`size-1 rounded-full bg-cobalt/50 ${i <= 2 ? 'max-md:hidden' : ''}`} />}
            {fact}
          </li>
        ))}
      </ul>

      {introRunning && (
        <button
          type="button"
          onClick={() => skipRef.current()}
          className="group absolute right-4 bottom-4 z-10 inline-flex h-11 cursor-pointer items-center gap-2 px-3 font-caps text-lg font-semibold tracking-[0.01em] text-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt md:right-8 md:bottom-6"
        >
          <span className="underline decoration-cobalt/35 decoration-1 underline-offset-[6px] transition-[text-decoration-color] duration-300 group-hover:decoration-cobalt">{hero.skipLabel}</span>
          <span aria-hidden="true">→</span>
        </button>
      )}
    </section>
  )
}
