import { useEffect, useRef } from 'react'
import gsap from 'gsap'

/**
 * Le lointain (远景) des rouleaux shan shui : montagnes pâles au pied de l'écran et nuages ruyi qui dérivent,
 * tirés de la première image du vol. Calque fixe derrière tout le contenu (qui glisse dessus : parallaxe sans calcul).
 * Absent du hero (qui a sa propre aquarelle), il monte en fondu pendant qu'on le quitte.
 */
export function Lointain() {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    // l'élément, pas '#accueil' : gsap.context(…, root) chercherait le sélecteur dans ce calque
    const hero = document.getElementById('accueil')
    if (!root || !hero) return
    const ctx = gsap.context(() => {
      // calé sur le défilement (pas une animation au temps) : suit le geste, mouvement réduit compris
      gsap.fromTo(
        root,
        { autoAlpha: 0 },
        { autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 30%', scrub: true } },
      )
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={rootRef} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-1 overflow-hidden opacity-0">
      {/* nuages : deux volutes qui dérivent très lentement, en sens contraire */}
      <img
        src="/assets/lointain-nuages.webp"
        width={1600}
        height={589}
        alt=""
        decoding="async"
        className="absolute top-[12%] -left-[8%] w-[52vw] min-w-[30rem] max-w-none opacity-45 animate-[drift_70s_ease-in-out_infinite_alternate] motion-reduce:animate-none"
      />
      <img
        src="/assets/lointain-nuages.webp"
        width={1600}
        height={589}
        alt=""
        decoding="async"
        className="absolute top-[40%] -right-[10%] w-[40vw] min-w-[24rem] max-w-none -scale-x-100 opacity-30 animate-[drift_95s_ease-in-out_infinite_alternate-reverse] motion-reduce:animate-none"
      />
      {/* montagnes : posées au pied de l'écran, le haut se dissout dans la brume */}
      <img
        src="/assets/lointain-montagnes.webp"
        width={2200}
        height={671}
        alt=""
        decoding="async"
        className="absolute bottom-0 left-1/2 w-[max(100vw,68rem)] max-w-none -translate-x-1/2 opacity-[0.16] [mask-image:linear-gradient(to_top,black_45%,transparent)]"
      />
    </div>
  )
}
