import type Lenis from 'lenis'

/** Instance Lenis courante (null en mouvement réduit) : posée par SmoothScroll, lue par les boutons qui font défiler. */
export const scroller: { lenis: Lenis | null } = { lenis: null }

export function scrollToY(y: number, duration = 2.2) {
  if (scroller.lenis) scroller.lenis.scrollTo(y, { duration })
  else window.scrollTo({ top: y, behavior: 'smooth' })
}
