import { useEffect, type ReactNode } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scroller } from '../lib/scroll'

gsap.registerPlugin(ScrollTrigger)

/** Instance unique de Lenis, pilotée par le ticker GSAP pour rester synchrone avec ScrollTrigger. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({ lerp: 0.085, autoRaf: false, anchors: { offset: -88 } }) // ancres (Accès, Réserver) : glissé, sous le header fixe
    scroller.lenis = lenis
    if (scroller.locked) lenis.stop() // l'intro du hero tourne déjà : Lenis naît à l'arrêt
    const raf = (time: number) => lenis.raf(time * 1000)

    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
      scroller.lenis = null
    }
  }, [])

  return <>{children}</>
}
