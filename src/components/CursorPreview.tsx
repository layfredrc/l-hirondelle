import { useEffect, useRef, useState, type RefObject } from 'react'
import gsap from 'gsap'
import type { Illustration } from '../data/content'

const FINE_POINTER = '(hover: hover) and (pointer: fine) and (min-width: 768px)'

/**
 * Aperçu au survol (souris, ≥ 768px) : l'aquarelle de la ligne survolée ([data-preview="<index>"])
 * apparaît et suit le pointeur dans `areaRef`.
 * Le point d'ancrage bouge en left/top, jamais en transform/opacity : un ancêtre transformé isolerait
 * le groupe de fusion et le blanc du mix-blend-multiply réapparaîtrait sur le papier.
 * `slip` : l'aquarelle est posée sur un feuillet papier (fond sombre, où le multiply la noircirait).
 */
export function CursorPreview({
  areaRef,
  images,
  slip = false,
}: {
  areaRef: RefObject<HTMLElement | null>
  images: (Illustration | undefined)[]
  slip?: boolean
}) {
  const pointRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<number | null>(null)

  useEffect(() => {
    const area = areaRef.current
    const point = pointRef.current
    if (!area || !point || !matchMedia(FINE_POINTER).matches) return

    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.55
    const toX = gsap.quickTo(point, 'left', { duration, ease: 'power3' })
    const toY = gsap.quickTo(point, 'top', { duration, ease: 'power3' })
    let pointer: { x: number; y: number } | null = null
    let shown = false

    const update = () => {
      if (!pointer) return
      const row = document.elementFromPoint(pointer.x, pointer.y)?.closest<HTMLElement>('[data-preview]')
      const i = row && area.contains(row) ? Number(row.dataset.preview) : NaN
      const next = images[i] ? i : null
      const box = area.getBoundingClientRect()
      const x = pointer.x - box.left
      const y = pointer.y - box.top
      if (next !== null && !shown) gsap.set(point, { left: x, top: y }) // apparaît sous le curseur, sans glisser depuis l'ancienne position
      toX(x)
      toY(y)
      shown = next !== null
      setActive(next)
    }
    const onMove = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY }
      update()
    }
    const onLeave = () => {
      pointer = null
      shown = false
      setActive(null)
    }

    area.addEventListener('pointermove', onMove)
    area.addEventListener('pointerleave', onLeave)
    window.addEventListener('scroll', update, { passive: true }) // la molette fait défiler les lignes sous un curseur immobile
    return () => {
      area.removeEventListener('pointermove', onMove)
      area.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('scroll', update)
    }
  }, [areaRef, images])

  const on = active !== null

  return (
    <div ref={pointRef} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 hidden md:block">
      <div
        className={`absolute -top-[10rem] -left-[8rem] h-[20rem] w-[16rem] ${
          slip
            ? `bg-paper p-5 transition-[opacity,scale,rotate] duration-500 ease-out ${on ? 'scale-100 -rotate-2 opacity-100' : 'scale-90 rotate-0 opacity-0'}`
            : ''
        }`}
      >
        <div className="relative size-full">
          {images.map(
            (img, i) =>
              img && (
                <img
                  key={img.src}
                  src={img.src}
                  width={img.width}
                  height={img.height}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className={`absolute inset-0 size-full object-contain mix-blend-multiply transition-[opacity,scale,rotate] duration-500 ease-out motion-reduce:transition-none ${
                    active === i ? 'scale-100 rotate-0 opacity-100' : 'scale-90 -rotate-3 opacity-0'
                  }`}
                />
              ),
          )}
        </div>
      </div>
    </div>
  )
}
