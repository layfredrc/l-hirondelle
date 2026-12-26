import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { hero, heroBand, invitation, nav, primaryAction } from '../../data/content'
import { lockScroll, unlockScroll } from '../../lib/scroll'
import { openStatus } from '../../lib/closures'

// à part : les fermetures viennent du serveur, le hero s'affiche sans les attendre
const LiveStatus = lazy(() => import('../LiveStatus').catch(() => ({ default: () => openStatus([], invitation.hours) })))
const HeroClosure = lazy(() => import('../HeroClosure').catch(() => ({ default: () => null })))

/** Le vol (5 s, générée par scripts/prepare-intro.mjs) et sa dernière image, visuel fixe du hero. */
const VIDEO_URL = '/intro/vol.mp4'
const STILL_URL = '/intro/hero.webp'
/** Réseau trop lent ou lecture auto bloquée (iOS économie d'énergie) : passé ce délai sans lecture, on atterrit. */
const READY_TIMEOUT_MS = 3000
/** Vol de 5 s joué en ~3 s : le visiteur affamé n'attend pas. */
const PLAYBACK_RATE = 1.6
/** Part du vol à laquelle le hero (titre, repère, CTA) et la navigation apparaissent. */
const REVEAL_AT = 0.7
/** Temps posé sur la devanture entre deux vols (boucle du hero). */
const REPLAY_AFTER_S = 15
const fitEase = gsap.parseEase('power2.inOut')

/**
 * Acte 1 — intro auto-play puis hero d'un écran (100svh).
 * L'hirondelle vole des monts du Hunan jusqu'à la devanture (~3 s, bouton « Passer l'intro ») ; le premier
 * geste (molette, toucher, touche) atterrit aussitôt. Ensuite, comme la vidéo de fond de la référence, le vol revient
 * en boucle : 15 s sur la devanture, fondu, nouveau vol (×1). Bouton pause/lecture (survol, clavier, toujours au doigt).
 * Intro une fois par session ; sur un lien profond (#ancre) ou au retour, la boucle démarre directement.
 * Mouvement réduit : ni intro ni boucle, la devanture fixe (hero.webp).
 * La vidéo est dessinée dans le canvas (cadrage, bords fondus) ; tout se cale sur son currentTime.
 */
export function Act1HeroCanvas({ playIntro }: { playIntro: boolean }) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const skipRef = useRef<() => void>(() => {})
  // pause choisie par le visiteur : la boucle ne repart pas toute seule (retour à l'écran)
  const userPausedRef = useRef(false)
  // applique la pause/lecture du visiteur à la boucle (vol ou attente), branché par l'effet
  const controlsRef = useRef<() => void>(() => {})
  const [introRunning, setIntroRunning] = useState(playIntro)
  const [looping, setLooping] = useState(false)
  const [paused, setPaused] = useState(false)
  const [status] = useState(() => openStatus([], invitation.hours))

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    const ctx2d = canvas?.getContext('2d')
    if (!section || !canvas || !ctx2d) return

    // fit : 0 = cadrage d'ouverture, 1 = cadrage final du hero
    const state = { fit: playIntro ? 0 : 1 }
    let source: HTMLVideoElement | HTMLImageElement | null = null
    let cancelled = false
    let loopOn = false

    const render = () => {
      if (!source) return
      const iw = source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth
      const ih = source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight
      if (!iw || !ih) return

      const { width: cw, height: ch } = canvas
      // object-contain ; pendant le vol le cadrage glisse vers la devanture (centrée à ~54 % de la vidéo).
      // Le hero est la zone au-dessus du bandeau bleu : la devanture s'y pose, centrée, sans texte par-dessus.
      // Portrait : ×1.5 (l'oiseau traverse tout le cadre, un plan plus serré le perdrait).
      const portrait = cw < ch
      const f = state.fit
      const boost = portrait ? 1.5 : 1
      const s = Math.min(cw / iw, ch / ih) * boost
      const dw = iw * s
      const dh = ih * s
      const dx = cw * 0.5 - (0.5 + 0.04 * f) * dw
      const dy = (ch - dh) / 2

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
        // la vidéo déjà à l'écran (boucle en vol) garde la main
        if (cancelled || !landed || source === videoRef.current) return
        source = still
        render()
      })
      .catch(() => {})

    const video = videoRef.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Boucle : vol (×1) → 15 s posé sur la devanture → fondu par le papier → le vol repart.
    // Redessinée seulement quand l'image de la vidéo change (48 i/s, détourage coûteux).
    let lastTime = -1
    const loopTick = () => {
      if (!video || video.currentTime === lastTime) return
      lastTime = video.currentTime
      render()
    }
    let inView = true
    let hold: gsap.core.Tween | null = null
    const fade = (opacity: number, duration: number, onComplete?: () => void) =>
      ctx.add(() => gsap.to(canvas, { opacity, duration, ease: 'power1.inOut', onComplete }))

    const replay = () => {
      if (!video || cancelled) return
      hold?.kill()
      hold = null
      fade(0, 0.6, () => {
        video.currentTime = 0
        video
          .play()
          .then(() => {
            if (cancelled) return
            source = video
            fade(1, 0.8)
          })
          .catch(() => {
            // démontage (StrictMode) : ce rejet ne doit pas toucher au montage suivant
            if (cancelled) return
            // lecture auto refusée (économie d'énergie iOS…) : la devanture fixe revient, sans bouton
            loopOn = false
            gsap.ticker.remove(loopTick)
            if (still.complete && still.naturalWidth) source = still
            render()
            fade(1, 0.4)
            setLooping(false)
          })
      })
    }
    // la devanture reste à l'écran, le prochain vol part dans REPLAY_AFTER_S
    const scheduleReplay = () => {
      if (!loopOn || cancelled) return
      hold?.kill()
      ctx.add(() => {
        hold = gsap.delayedCall(REPLAY_AFTER_S, replay)
      })
      if (!inView || userPausedRef.current) hold?.pause()
    }
    // hors écran ou pause du visiteur : vol et attente suspendus ; ils reprennent au retour
    const resume = () => {
      if (!video || !loopOn) return
      const go = inView && !userPausedRef.current
      if (hold) {
        if (go) hold.resume()
        else hold.pause()
      } else if (go) video.play().catch(() => {})
      else video.pause()
    }
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      resume()
    })
    io.observe(section)
    // « Lire » pendant l'attente : le vol repart tout de suite
    controlsRef.current = () => {
      if (!userPausedRef.current && hold && inView) replay()
      else resume()
    }

    const startLoop = () => {
      if (!video || reduced || cancelled || loopOn) return
      loopOn = true
      video.loop = false
      video.playbackRate = video.defaultPlaybackRate = 1
      video.addEventListener('ended', scheduleReplay)
      gsap.ticker.add(loopTick)
      setLooping(true)
      scheduleReplay()
    }

    const teardown = () => {
      cancelled = true
      gsap.ticker.remove(loopTick)
      io.disconnect()
      controlsRef.current = () => {}
      if (video) {
        video.removeEventListener('ended', scheduleReplay)
        video.pause()
        video.removeAttribute('src')
        video.load()
      }
      observer.disconnect()
      ctx.revert()
    }

    // Pas d'intro : la devanture fixe, puis le premier vol dans REPLAY_AFTER_S (sauf mouvement réduit)
    if (!playIntro || !video) {
      if (video && !reduced) {
        video.muted = true
        video.preload = 'auto'
        video.src = VIDEO_URL
        startLoop()
      }
      return teardown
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
      startLoop()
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
      window.clearTimeout(timer)
      gestures.forEach((g) => window.removeEventListener(g, land))
      gsap.ticker.remove(tick)
      video.removeEventListener('loadeddata', onFirstFrame)
      video.removeEventListener('ended', land)
      teardown()
      skipRef.current = () => {}
      if (!landed) unlockScroll() // démontage en plein vol (StrictMode) : ne jamais laisser la page figée
    }
  }, [playIntro])

  const togglePlayback = () => {
    userPausedRef.current = !userPausedRef.current
    setPaused(userPausedRef.current)
    controlsRef.current()
  }

  // masqué jusqu'à la révélation quand l'intro joue ; GSAP l'affiche (autoAlpha) à REVEAL_AT du vol
  const hidden = playIntro ? 'invisible opacity-0' : ''

  return (
    <section ref={sectionRef} id="accueil" className="relative flex h-svh flex-col" aria-labelledby="hero-title">
      {/* la devanture (fin du vol), au-dessus du bandeau : sous le header fixe */}
      <div className="group/hero relative min-h-0 flex-1 pt-14 md:pt-16">
        <div className="relative size-full">
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full mix-blend-multiply" aria-hidden="true" />
        </div>
        <p className="sr-only">Aquarelle de la devanture bleue de L'Hirondelle au {invitation.address.street}, une hirondelle posée sur l'enseigne.</p>
        {/* source du vol, dessinée dans le canvas ; dans le DOM (invisible) pour la lecture auto sur iOS */}
        <video ref={videoRef} muted playsInline preload="none" aria-hidden="true" className="pointer-events-none absolute size-px opacity-0" />

        {/* pause/lecture de la boucle (référence : contrôle de la vidéo de fond) ; au doigt, pas de survol : toujours visible */}
        {looping && (
          <button
            type="button"
            onClick={togglePlayback}
            aria-label={paused ? hero.video.play : hero.video.pause}
            className="absolute bottom-2 left-4 z-10 inline-flex size-11 cursor-pointer items-center justify-center text-cobalt opacity-0 transition-opacity duration-300 group-hover/hero:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt md:left-8 [@media(hover:none)]:opacity-100"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="currentColor">
              {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 2.5h3v11H4zm5 0h3v11H9z" />}
            </svg>
          </button>
        )}

        {/* 湘辣诱惑 : le nom peint sur la devanture, en colonne à droite */}
        <div data-reveal className={`absolute top-24 right-10 max-md:hidden ${hidden}`}>
          {/* w-[1.05em] = une colonne : sans largeur fixée, WebKit la calcule avec la police de repli (colonne hors écran sur iPhone) */}
          <p className="w-[1.05em] font-brush text-[2.25rem] leading-[1.05] text-cobalt [writing-mode:vertical-rl] md:text-[clamp(2.5rem,4vw,4rem)]">
            <span lang="zh-Hans">{hero.cnName.text}</span>
            <span className="sr-only">
              {' '}
              ({hero.cnName.pinyin} — {hero.cnName.fr})
            </span>
          </p>
        </div>
      </div>

      {/* le bandeau bleu devanture : le nom à gauche, trois lignes et l'action à droite */}
      <div data-reveal className={`bg-cobalt text-paper ${hidden}`}>
        <div className="mx-auto grid max-w-[1440px] gap-5 px-6 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-10 md:px-10 md:py-7">
          <h1 id="hero-title" className="text-[clamp(2rem,3.4vw,3rem)] leading-[1.02] uppercase">
            {heroBand.name}
            <br />
            {heroBand.kind}
            {/* mobile : la colonne verticale mordrait sur la devanture, le nom chinois passe dans le bandeau */}
            <span lang="zh-Hans" aria-hidden="true" className="mt-2 block font-brush text-3xl normal-case md:hidden">
              {hero.cnName.text}
            </span>
          </h1>
          <div className="flex flex-col gap-5">
            <p className="max-w-[62ch] text-base leading-snug uppercase md:text-lg">
              {heroBand.lines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
            <Suspense>
              <HeroClosure />
            </Suspense>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href={primaryAction.href}
                className="inline-flex h-12 items-center gap-3 border border-paper px-5 text-base uppercase tracking-[0.06em] transition-colors duration-300 hover:bg-paper hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper"
              >
                {primaryAction.label}
                <span aria-hidden="true">→</span>
              </a>
              <a
                href={nav.menuHref}
                className="group inline-flex h-12 items-center gap-3 text-base uppercase tracking-[0.06em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper"
              >
                {nav.menuLabel}
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </a>
              <span className="text-sm uppercase tracking-[0.06em] text-paper/85">
                <Suspense fallback={status}>
                  <LiveStatus />
                </Suspense>
              </span>
            </div>
          </div>
        </div>
      </div>

      {introRunning && (
        <button
          type="button"
          onClick={() => skipRef.current()}
          className="group absolute right-4 bottom-4 z-10 inline-flex h-11 cursor-pointer items-center gap-2 px-3 text-lg font-bold tracking-[0.01em] text-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt md:right-8 md:bottom-6"
        >
          <span className="underline decoration-cobalt/35 decoration-1 underline-offset-[6px] transition-[text-decoration-color] duration-300 group-hover:decoration-cobalt">{hero.skipLabel}</span>
          <span aria-hidden="true">→</span>
        </button>
      )}
    </section>
  )
}
