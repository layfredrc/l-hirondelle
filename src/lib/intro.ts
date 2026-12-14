/**
 * L'intro auto-play joue à chaque chargement de la home, sauf :
 * - en mouvement réduit ;
 * - sur un lien profond (#acces, #reserver…) : le visiteur vise une section, on ne le ramène pas en haut.
 */
export function shouldPlayIntro(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  return window.location.hash === ''
}
