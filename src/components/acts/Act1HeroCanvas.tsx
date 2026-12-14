import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { hero } from '../../data/content'
import { scrollToY } from '../../lib/scroll'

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
        scrollTrigger: { trigger: section, start: 'top top', end: '+=120%' /* 220vh au total : deux gestes de scroll jusqu'à la porte */, scrub: true, pin: true },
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

  // atterrissage = 66 % du pin (+=120 % de l'écran) : titre posé, porte pas encore ouverte
  const fly = () => {
    const section = sectionRef.current
    if (section) scrollToY(section.getBoundingClientRect().top + window.scrollY + window.innerHeight * 1.2 * 0.66)
  }

  return (
    <section ref={sectionRef} className="relative h-svh overflow-hidden bg-paper" aria-labelledby="hero-title">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full mix-blend-multiply" aria-hidden="true" />

      <div data-copy className="relative mx-auto max-w-[1440px] px-6 pt-24 md:px-12 md:pt-[max(9vh,7rem)]">
        {/* 湘 : abréviation officielle du Hunan, posée comme un sceau */}
        <span
          data-eyebrow
          aria-hidden="true"
          className="grid size-9 place-items-center bg-cobalt font-cn text-lg font-bold text-paper md:size-12 md:text-2xl"
        >
          湘
        </span>
        <h1
          id="hero-title"
          className="mt-4 font-serif text-[clamp(3.25rem,7vw,7rem)] leading-[0.92] font-medium tracking-[-0.02em] text-cobalt md:mt-5"
        >
          <span className="sr-only">
            {hero.title} · {hero.headline}
          </span>
          {/* mot par mot (insécables), lettre par lettre : l'encre se dépose à l'atterrissage */}
          <span aria-hidden="true">
            {hero.headline.split(' ').map((word, w) => (
              <span key={w}>
                {w > 0 && ' '}
                <span className="inline-block whitespace-nowrap">
                  {[...word].map((char, i) => (
                    <span key={i} data-letter className="inline-block">
                      {char}
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </span>
        </h1>
        <p data-subtitle className="mt-4 max-w-[26ch] font-serif text-xl font-medium italic leading-snug text-cobalt mist-wash md:w-fit md:max-w-none md:text-3xl">
          {hero.subtitle}
        </p>
      </div>

      <div className="absolute inset-x-0 bottom-5 flex flex-col items-center gap-4 px-6 md:bottom-7 md:gap-5">
        {/* indication de scroll : lien texte souligné ; au clic, l'hirondelle vole jusqu'à la porte */}
        <div data-hint className="motion-reduce:hidden">
          <button
            type="button"
            data-hint-inner
            onClick={fly}
            className="group inline-flex h-11 cursor-pointer items-center gap-2.5 whitespace-nowrap font-caps text-lg font-bold tracking-[0.04em] text-cobalt mist-wash focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt md:text-xl"
          >
            <span className="underline decoration-cobalt/35 decoration-1 underline-offset-[6px] transition-[text-decoration-color] duration-300 group-hover:decoration-cobalt">
              <span className="max-[419px]:hidden">{hero.scrollHint}</span>
              <span className="min-[420px]:hidden">{hero.scrollHintShort}</span>
            </span>
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 animate-[hint-nudge_1.8s_ease-in-out_infinite] md:size-5" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M8 2.5v10M3.5 8.5 8 13l4.5-4.5" />
            </svg>
          </button>
        </div>
        {/* repère rassurant, lisible dès le pixel 0 ; s'efface avec le titre quand on pousse la porte */}
        <ul
          data-copy
          className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-caps text-base font-bold tracking-[0.04em] text-cobalt mist-wash md:text-xl"
        >
          {hero.facts.map((fact, i) => (
            <li key={fact} className="flex items-center gap-3 max-md:first:basis-full max-md:first:justify-center">
              {i > 0 && <span aria-hidden="true" className={`size-1 rounded-full bg-cobalt/50 ${i === 1 ? 'max-md:hidden' : ''}`} />}
              {fact}
            </li>
          ))}
        </ul>
      </div>

      <div data-veil className="invisible absolute inset-0 bg-cobalt opacity-0" aria-hidden="true" />
    </section>
  )
}
