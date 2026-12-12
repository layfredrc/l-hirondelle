import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { hero } from '../../data/content'

type Sequence = { path: string; count: number }

const DESKTOP: Sequence = { path: '/frames/desktop', count: 120 }
const MOBILE: Sequence = { path: '/frames/mobile', count: 60 }
/** Centre de la porte bleue sur la dernière frame, en fraction de l'image. */
const DOOR = { x: 0.38, y: 0.74 }
const MAX_ZOOM = 14

const frameUrl = (seq: Sequence, i: number) =>
  `${seq.path}/frame_${String(i + 1).padStart(3, '0')}.webp`

export function Act1HeroCanvas() {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    const ctx2d = canvas?.getContext('2d')
    if (!section || !canvas || !ctx2d) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // shortcut: la séquence est choisie au montage, pas au resize ; recharger la page si on franchit 768px
    const seq = window.innerWidth < 768 ? MOBILE : DESKTOP
    const images: (HTMLImageElement | undefined)[] = new Array(seq.count)
    // fit : 0 = plan serré d'ouverture (portrait), 1 = cadrage d'atterrissage sous le titre
    const state = { frame: reduced ? seq.count - 1 : 0, zoom: 1, fit: reduced ? 1 : 0 }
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

      // Poussée dans la porte : le point focal glisse vers le centre de l'écran pendant le zoom
      const z = state.zoom
      const t = (z - 1) / (MAX_ZOOM - 1)
      const fx = dx + DOOR.x * dw
      const fy = dy + DOOR.y * dh
      const px = fx + (cw / 2 - fx) * t
      const py = fy + (ch / 2 - fy) * t

      ctx2d.setTransform(1, 0, 0, 1, 0, 0)
      ctx2d.clearRect(0, 0, cw, ch)
      ctx2d.setTransform(z, 0, 0, z, px - z * fx, py - z * fy)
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

    // LCP : la première frame (ou la dernière en mouvement réduit) d'abord, le reste ensuite
    const first = reduced ? seq.count - 1 : 0
    void load(first).then(() => {
      if (reduced || cancelled) return
      for (let i = 1; i < seq.count; i++) void load(i)
    })

    const ctx = gsap.context(() => {
      if (reduced) return

      gsap.from('[data-hint-inner]', { autoAlpha: 0, y: 8, duration: 1.2, delay: 0.6, ease: 'power2.out' })

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: section, start: 'top top', end: '+=500%', scrub: true, pin: true },
      })

      tl.to('[data-hint]', { autoAlpha: 0, duration: 0.04 }, 0)
        .to(state, { frame: seq.count - 1, duration: 0.55, onUpdate: render }, 0)
        .to(state, { fit: 1, duration: 0.16, ease: 'power2.inOut', onUpdate: render }, 0.28)
        // Atterrissage : l'encre du titre se dépose lettre par lettre
        .from('[data-eyebrow]', { autoAlpha: 0, y: 12, duration: 0.06 }, 0.42)
        .from(
          '[data-letter]',
          { autoAlpha: 0, yPercent: 14, filter: 'blur(12px)', stagger: 0.008, duration: 0.08, ease: 'power2.out' },
          0.45,
        )
        .from('[data-subtitle]', { autoAlpha: 0, y: 12, duration: 0.06 }, 0.56)
        // La porte s'ouvre sous nos pas : zoom, puis le bleu de la devanture devient la lumière du papier
        .to('[data-copy]', { autoAlpha: 0, y: -24, duration: 0.06, ease: 'power1.in' }, 0.7)
        .to(state, { zoom: MAX_ZOOM, duration: 0.22, ease: 'power3.in', onUpdate: render }, 0.7)
        .to('[data-veil]', { autoAlpha: 1, duration: 0.08 }, 0.84)
        .to('[data-veil]', { backgroundColor: '#F4EFE6', duration: 0.08 }, 0.92)
    }, section)

    return () => {
      cancelled = true
      observer.disconnect()
      ctx.revert()
    }
  }, [])

  return (
    <section ref={sectionRef} className="relative h-svh overflow-hidden bg-paper" aria-labelledby="hero-title">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full mix-blend-multiply" aria-hidden="true" />

      <div data-copy className="relative mx-auto max-w-[1440px] px-6 pt-24 md:px-12 md:pt-[9vh]">
        <p data-eyebrow className="font-sans text-xs font-medium uppercase tracking-[0.28em] text-ink-muted md:text-sm">
          {hero.eyebrow}
        </p>
        <h1
          id="hero-title"
          className="mt-4 font-serif text-[clamp(3.5rem,9vw,9rem)] leading-[0.9] font-medium tracking-[-0.02em] text-cobalt"
        >
          <span className="sr-only">{hero.title}</span>
          <span aria-hidden="true">
            {[...hero.title].map((char, i) => (
              <span key={i} data-letter className="inline-block">
                {char}
              </span>
            ))}
          </span>
        </h1>
        <p data-subtitle className="mt-5 max-w-[26ch] md:max-w-none font-serif text-xl italic leading-snug text-cobalt md:text-2xl">
          {hero.subtitle}
        </p>
      </div>

      <div data-hint className="absolute inset-x-0 bottom-8 flex justify-center motion-reduce:hidden">
        <div data-hint-inner className="flex flex-col items-center gap-3">
          <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.3em] text-cobalt">
            {hero.scrollHint}
          </span>
          <span className="block h-10 w-px origin-top animate-[ink-drip_2.8s_ease-in-out_infinite] bg-cobalt/60" />
        </div>
      </div>

      <div data-veil className="invisible absolute inset-0 bg-cobalt opacity-0" aria-hidden="true" />
    </section>
  )
}
