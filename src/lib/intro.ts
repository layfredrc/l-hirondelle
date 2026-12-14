const SEEN_KEY = 'lhirondelle_intro_seen'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** L'intro auto-play ne joue qu'une fois par session, et jamais en mouvement réduit. */
export function shouldPlayIntro(): boolean {
  if (reducedMotion()) return false
  try {
    return sessionStorage.getItem(SEEN_KEY) === null
  } catch {
    return true // stockage indisponible (navigation privée stricte) : on joue l'intro
  }
}

export function markIntroSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, '1')
  } catch {
    // sans stockage, l'intro rejouera au prochain chargement : sans gravité
  }
}
