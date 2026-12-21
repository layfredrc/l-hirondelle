import { useLayoutEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/** Courbes mesurées sur le template Fleur (docs/fleur-audit.md §7), en équivalents GSAP. */
export const EASE = {
  float: 'sine.inOut', // cubic-bezier(0.445,0.05,0.55,0.95)
  reveal: 'power2.inOut', // cubic-bezier(0.645,0.045,0.355,1)
}

/** Équivalent ScrollTrigger de `cover p` d'une ViewTimeline : 0 = le haut de l'élément touche le bas de l'écran, 1 = son bas quitte le haut. */
export const cover = (el: HTMLElement, p: number) => () => `top ${innerHeight - p * (innerHeight + el.offsetHeight)}px`

/**
 * Lance `setup` dans un gsap.matchMedia limité à `ref` : rien n'est créé sous prefers-reduced-motion
 * (le contenu reste dans son état final), et tout est annulé au démontage (revert, comme gsap.context).
 */
export function useMotion(ref: RefObject<HTMLElement | null>, setup: (root: HTMLElement, isDesktop: boolean) => void) {
  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add({ motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 768px)' }, (c) => {
      if (c.conditions?.motion) setup(root, !!c.conditions.desktop)
    }, root)
    return () => mm.revert()
    // setup est défini en ligne par chaque section ; il ne doit tourner qu'au montage
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

/** E8 / E9 : apparition à l'entrée, une seule fois (opacité + 60 px vers le haut). */
export function floatIn(targets: gsap.TweenTarget, trigger: Element, vars: gsap.TweenVars = {}) {
  gsap.from(targets, {
    autoAlpha: 0,
    y: 60,
    duration: 0.3,
    ease: EASE.float,
    ...vars,
    scrollTrigger: { trigger, start: 'top 85%', once: true },
  })
}

/** E7 : volet de gauche à droite sur un titre, une seule fois. */
export function revealIn(el: Element) {
  gsap.fromTo(
    el,
    { clipPath: 'inset(0 100% 0 0)' },
    { clipPath: 'inset(0 0% 0 0)', duration: 1.2, ease: EASE.reveal, scrollTrigger: { trigger: el, start: 'top 85%', once: true } },
  )
}

/**
 * E2 à E4 : boucles des dessins marqués `data-loop` (breathe-x, breathe-y, swing, wiggle).
 * `data-loop-range` : amplitude de breathe en px (10 par défaut ; 25 sur « À propos », comme la page About de Fleur).
 * Mieux que Fleur : chaque boucle est en pause hors écran.
 */
export function loopDrawings(root: HTMLElement) {
  root.querySelectorAll<HTMLElement | SVGElement>('[data-loop]').forEach((el) => {
    const kind = el.dataset.loop
    const tl = gsap.timeline({ repeat: -1, paused: true })
    if (kind === 'breathe-x' || kind === 'breathe-y') {
      const axis = kind === 'breathe-x' ? 'x' : 'y'
      const range = Number(el.dataset.loopRange ?? 10)
      tl.to(el, { [axis]: range, duration: 1.25, ease: 'sine.out' })
        .to(el, { [axis]: -range, duration: 2.5, ease: 'sine.inOut' })
        .to(el, { [axis]: 0, duration: 1.25, ease: 'sine.in' })
    } else if (kind === 'swing') {
      // balancier autour d'un pivot en haut, comme un objet suspendu
      gsap.set(el, { transformOrigin: '50% 0%' })
      tl.to(el, { rotation: 12, duration: 2, ease: 'sine.inOut' })
        .to(el, { rotation: -12, duration: 4, ease: 'sine.inOut' })
        .to(el, { rotation: 0, duration: 2, ease: 'sine.inOut' })
    } else if (kind === 'wiggle') {
      tl.to(el, {
        keyframes: { '18%': { rotation: 10, y: -10 }, '35%': { rotation: -8, y: 0 }, '53%': { rotation: 6 }, '73%': { rotation: -4 }, '100%': { rotation: 0 } },
        duration: 10,
        ease: 'none',
      })
    }
    ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: (s) => tl.paused(!s.isActive) })
  })
}
