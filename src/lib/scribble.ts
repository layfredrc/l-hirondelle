import gsap from 'gsap'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'

gsap.registerPlugin(DrawSVGPlugin)

/**
 * Transition entre les pages (« Blue scribble », d'après extrafazant.nl) : un trait cobalt griffonne
 * tout l'écran, la page suivante se charge dessous, puis le trait s'efface dans son sens de tracé.
 * Le site a trois pages HTML (pas de routeur) : la page quittée pose KEY, la page d'arrivée naît
 * recouverte (script en tête des trois index.html, qui lit la même clé) et joue l'effacement.
 * Mouvement réduit : navigation native, sans trait.
 */
const KEY = 'hirondelle:scribble'
// une boucle large puis une boucle intérieure ; épaisseur en unités du viewBox (pas en %, que Chrome résout plus petit) : à 340, le tracé couvre tout l'écran, avec de la marge (l'œil de la boucle intérieure s'ouvre sous ~300)
const PATH = 'M60 220C320 0 980 20 930 480C880 960 300 1000 120 760C-40 540 180 250 480 270C780 290 800 520 660 660C520 800 300 740 280 640C260 520 330 440 500 450C700 460 880 640 940 940'

let leaving: gsap.core.Timeline | null = null

function overlay() {
  const el = document.createElement('div')
  el.className = 'scribble'
  el.setAttribute('aria-hidden', 'true')
  el.setAttribute('popover', 'manual')
  el.innerHTML = `<svg viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="${PATH}"/></svg>`
  document.body.append(el)
  el.showPopover?.() // couche supérieure : passe aussi au-dessus du menu burger (<dialog> ouvert)
  return { el, path: el.querySelector('path')! }
}

function reveal(el: Element, path: SVGPathElement) {
  gsap.fromTo(
    path,
    { drawSVG: '0% 100%', strokeWidth: 340 },
    { drawSVG: '100% 100%', strokeWidth: 50, duration: 1.25, ease: 'power1.inOut', delay: 0.15, onComplete: () => el.remove() },
  )
}

function consumeFlag() {
  try {
    const set = sessionStorage.getItem(KEY) !== null
    sessionStorage.removeItem(KEY)
    return set
  } catch {
    return false // stockage bloqué : pas de transition, la page s'affiche normalement
  }
}

// arrivée : l'écran est déjà bleu (index.html), le trait plein prend le relais puis s'efface
if (consumeFlag()) {
  const { el, path } = overlay()
  gsap.set(path, { drawSVG: '0% 100%', strokeWidth: 340 })
  delete document.documentElement.dataset.scribble
  reveal(el, path)
}

document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || leaving) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const a = (e.target as Element | null)?.closest?.('a')
  if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return
  const url = new URL(a.href, location.href)
  // tel:, mailto:, autre site, ou ancre de la page courante : comportement natif
  if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return

  e.preventDefault()
  const { path } = overlay()
  leaving = gsap
    .timeline({
      onComplete: () => {
        try {
          sessionStorage.setItem(KEY, '1')
        } catch {
          /* la page d'arrivée s'affichera sans effacement */
        }
        location.href = url.href
      },
    })
    .fromTo(path, { drawSVG: '0% 0%', strokeWidth: 50 }, { drawSVG: '0% 100%', duration: 1, ease: 'power1.inOut' }, 0)
    .to(path, { strokeWidth: 340, duration: 0.75, ease: 'power1.inOut' }, 0.25)
})

// retour arrière (bfcache) : la page revient telle qu'on l'a quittée, couverte ; on l'efface
addEventListener('pageshow', (e) => {
  if (!e.persisted || !leaving) return
  leaving.kill()
  leaving = null
  consumeFlag()
  document.querySelectorAll('.scribble').forEach((el) => reveal(el, el.querySelector('path')!))
})
