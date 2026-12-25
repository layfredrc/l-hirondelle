import gsap from 'gsap'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'

gsap.registerPlugin(DrawSVGPlugin)

/**
 * Transition entre les pages (« Blue scribble », d'après extrafazant.nl) : un trait cobalt griffonne
 * tout l'écran, la page suivante se charge dessous, puis le trait s'efface dans son sens de tracé.
 * Le site a trois pages HTML (pas de routeur) : la page quittée pose KEY, la page d'arrivée naît
 * recouverte (script en tête des trois index.html, qui lit la même clé) et joue l'effacement.
 * Un liseré papier borde le trait : invisible sur une page blanche, il le dessine en blanc quand la page est elle-même cobalt.
 * Mouvement réduit : navigation native, sans trait.
 */
const KEY = 'hirondelle:scribble'
// Épaisseurs en unités du viewBox (pas en %, que Chrome résout plus petit) : `full` couvre tout l'écran, avec de la marge.
// Paysage : une boucle large puis une boucle intérieure, étirées à l'écran (l'œil de la boucle intérieure s'ouvre sous ~300).
// `rim` : ce que le liseré ajoute à l'épaisseur du trait (la moitié de chaque côté).
const WIDE = {
  d: 'M60 220C320 0 980 20 930 480C880 960 300 1000 120 760C-40 540 180 250 480 270C780 290 800 520 660 660C520 800 300 740 280 640C260 520 330 440 500 450C700 460 880 640 940 940',
  viewBox: '0 0 1000 1000',
  fit: 'none',
  thin: 50,
  full: 340,
  rim: 14,
}
// Portrait (téléphone) : des boucles d'écriture qui descendent l'écran, jamais étirées (`slice`), pour que le trait garde une seule épaisseur
const TALL = {
  d: 'M62 262C130 80 400 0 460 190C520 400 170 600 135 430C100 260 440 230 470 470C500 720 160 880 130 700C100 520 440 480 470 740C485 850 460 930 420 1010',
  viewBox: '0 0 600 1000',
  fit: 'xMidYMid slice',
  thin: 56,
  full: 360,
  rim: 10,
}

let leaving: { timeline: gsap.core.Timeline; layer: ReturnType<typeof overlay> } | null = null

function overlay() {
  const stroke = matchMedia('(max-aspect-ratio: 4/5)').matches ? TALL : WIDE
  const el = document.createElement('div')
  el.className = 'scribble'
  el.setAttribute('aria-hidden', 'true')
  el.setAttribute('popover', 'manual')
  el.innerHTML = `<svg viewBox="${stroke.viewBox}" preserveAspectRatio="${stroke.fit}"><path class="scribble-rim" d="${stroke.d}"/><path d="${stroke.d}"/></svg>`
  document.body.append(el)
  el.showPopover?.() // couche supérieure : passe aussi au-dessus du menu burger (<dialog> ouvert)
  // le liseré passe dessous et suit le trait : les deux tracés s'animent ensemble, à `rim` près
  const width = (value: number) => (i: number) => (i === 0 ? value + stroke.rim : value)
  return { el, paths: el.querySelectorAll('path'), thin: width(stroke.thin), full: width(stroke.full) }
}

function reveal({ el, paths, thin, full }: ReturnType<typeof overlay>) {
  gsap.fromTo(
    paths,
    { drawSVG: '0% 100%', strokeWidth: full },
    { drawSVG: '100% 100%', strokeWidth: thin, duration: 1.25, ease: 'power1.inOut', delay: 0.15, onComplete: () => el.remove() },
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
  const layer = overlay()
  gsap.set(layer.paths, { drawSVG: '0% 100%', strokeWidth: layer.full })
  delete document.documentElement.dataset.scribble
  reveal(layer)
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
  const layer = overlay()
  const { paths, thin, full } = layer
  const timeline = gsap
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
    .fromTo(paths, { drawSVG: '0% 0%', strokeWidth: thin }, { drawSVG: '0% 100%', duration: 1, ease: 'power1.inOut' }, 0)
    .to(paths, { strokeWidth: full, duration: 0.75, ease: 'power1.inOut' }, 0.25)
  leaving = { timeline, layer }
})

// retour arrière (bfcache) : la page revient telle qu'on l'a quittée, couverte ; on l'efface
addEventListener('pageshow', (e) => {
  if (!e.persisted || !leaving) return
  const { timeline, layer } = leaving
  timeline.kill()
  leaving = null
  consumeFlag()
  reveal(layer)
})
