/** L'intro auto-play joue à chaque chargement, sauf en mouvement réduit. */
export function shouldPlayIntro(): boolean {
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
