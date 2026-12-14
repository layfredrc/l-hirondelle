import type Lenis from 'lenis'

/**
 * Instance Lenis courante (null en mouvement réduit) et verrou de scroll de l'intro.
 * Le hero peut verrouiller avant que SmoothScroll ne crée Lenis (les effets enfants passent avant
 * ceux du parent) : SmoothScroll lit `locked` à la création et stoppe Lenis d'emblée.
 */
export const scroller: { lenis: Lenis | null; locked: boolean } = { lenis: null, locked: false }

export function lockScroll() {
  scroller.locked = true
  document.documentElement.classList.add('overflow-hidden')
  document.body.classList.add('overflow-hidden')
  scroller.lenis?.stop()
}

export function unlockScroll() {
  scroller.locked = false
  document.documentElement.classList.remove('overflow-hidden')
  document.body.classList.remove('overflow-hidden')
  const lenis = scroller.lenis
  if (!lenis) return
  // l'intro a tourné page figée : on recale Lenis sur la position réelle avant de le relancer
  lenis.resize()
  lenis.scrollTo(window.scrollY, { immediate: true, force: true })
  lenis.start()
}
