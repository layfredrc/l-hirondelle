const SEEN_KEY = 'hirondelle:intro-vue'

/**
 * L'intro auto-play joue une fois par session (onglet), sauf :
 * - en mouvement réduit ;
 * - sur un lien profond (#acces…) : le visiteur vise une section, on ne le ramène pas en haut.
 */
export function shouldPlayIntro(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (window.location.hash !== '') return false
  try {
    if (sessionStorage.getItem(SEEN_KEY)) return false
    sessionStorage.setItem(SEEN_KEY, '1')
  } catch {
    // stockage bloqué (navigation privée stricte) : l'intro joue, comme avant
  }
  return true
}
