import { useEffect, type ReactNode } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scroller } from '../lib/scroll'

gsap.registerPlugin(ScrollTrigger)

/** Instance unique de Lenis, pilotée par le ticker GSAP pour rester synchrone avec ScrollTrigger. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    // lien profond (#acces…) : la page est rendue après le saut natif du navigateur, on le refait une fois montée
    const target = window.location.hash ? document.getElementById(decodeURIComponent(window.location.hash.slice(1))) : null
    const frame = target ? requestAnimationFrame(() => target.scrollIntoView()) : 0 // scroll-padding-top : sous le header

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => cancelAnimationFrame(frame)

    const lenis = new Lenis({ lerp: 0.15, autoRaf: false, anchors: true }) // ancres glissées ; Lenis retranche déjà le scroll-padding-top de index.css (header fixe) : pas d'offset en plus
    scroller.lenis = lenis
    if (scroller.locked) lenis.stop() // l'intro du hero tourne déjà : Lenis naît à l'arrêt
    const raf = (time: number) => lenis.raf(time * 1000)

    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    return () => {
      cancelAnimationFrame(frame)
      gsap.ticker.remove(raf)
      lenis.destroy()
      scroller.lenis = null
    }
  }, [])

  return <>{children}</>
}
