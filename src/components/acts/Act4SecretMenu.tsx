import { useRef, useState } from 'react'
import { secretMenu, type SecretDish } from '../../data/content'
import { floatIn, loopDrawings, revealIn, useMotion } from '../../lib/motion'
import { Chili, RiceBowl, Wok } from '../Doodles'
import { ShowDishModal } from '../ShowDishModal'

/** Les deux états du texte de gauche partagent la même case : l'un s'efface pendant que l'autre arrive, sans que la page bouge. */
const swap = 'col-start-1 row-start-1 transition-[opacity,visibility] duration-500 ease-out motion-reduce:transition-none'
const shownIf = (on: boolean) => (on ? 'visible opacity-100' : 'invisible opacity-0')

/**
 * La Carte Secrète, sur l'aplat bleu devanture : la carte chinoise telle qu'elle est tendue en salle, noms au pinceau, sans traduction.
 * « Lire la carte » révèle les noms français de gauche à droite (volet E7), ligne après ligne, là où étaient les dessins.
 * Tout est déjà en place : seuls clip-path et opacity changent, la hauteur ne bouge pas (aucun ScrollTrigger.refresh).
 * Le sceau fait tampon au même moment.
 * Ensuite, chaque plat ouvre « Montrer en salle ».
 */
export function Act4SecretMenu() {
  const ref = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState<SecretDish | null>(null)

  useMotion(ref, (root) => {
    revealIn(root.querySelector('h2')!)
    floatIn(root.querySelectorAll('[data-cn]'), root.querySelector('ol')!, { stagger: 0.04, duration: 0.6, y: 24 })
    loopDrawings(root)
  })

  const unlock = () => {
    setOpen(true)
    titleRef.current?.focus({ preventScroll: true }) // le bouton disparaît : le focus revient au titre
  }

  return (
    // overflow-x-clip et non hidden : la colonne de gauche reste collée (sticky)
    <section ref={ref} id="carte-secrete" aria-labelledby="carte-secrete-titre" className="relative overflow-x-clip bg-cobalt text-paper">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-6 py-20 md:grid-cols-12 md:gap-10 md:px-10 md:py-28">
        <div className="md:sticky md:top-28 md:col-span-4 md:self-start">
          {/* le sceau 秘, en papier sur le bleu (le rouge y vibre) : on le presse pour lire la carte. Au clavier, le bouton suffit */}
          <button
            type="button"
            onClick={unlock}
            disabled={open}
            tabIndex={-1}
            aria-hidden="true"
            className={`mb-6 block aspect-[420/396] w-18 cursor-pointer bg-paper transition-[scale] duration-150 ease-out [mask:url(/assets/sceau-secret.png)_top/100%_auto_no-repeat] active:scale-90 disabled:cursor-default md:w-24 motion-reduce:transition-none ${open ? 'motion-safe:animate-[stamp_0.5s_ease-out]' : ''}`}
          />
          <h2 ref={titleRef} id="carte-secrete-titre" tabIndex={-1} className="text-[clamp(2rem,3.4vw,3rem)] leading-[1.02] uppercase outline-none">
            {secretMenu.title}
          </h2>
          <div className="mt-6 grid max-w-[36ch] text-lg leading-relaxed">
            <div className={`${swap} ${shownIf(!open)}`}>
              <p>{secretMenu.hook}</p>
              <button
                type="button"
                onClick={unlock}
                className="mt-8 inline-flex h-12 cursor-pointer items-center gap-3 border border-paper px-6 text-base uppercase tracking-[0.06em] transition-colors duration-200 ease-in-out hover:bg-paper hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper"
              >
                {secretMenu.open}
                <span aria-hidden="true">→</span>
              </button>
            </div>
            <div className={`${swap} ${shownIf(open)}`}>
              <p>{secretMenu.howTo}</p>
              <p className="mt-4">{secretMenu.prices}</p>
            </div>
          </div>
        </div>

        <div className="relative md:col-span-8">
          {/* à la place de la traduction, tant qu'elle n'est pas là */}
          <div aria-hidden="true" className={`pointer-events-none absolute inset-0 transition-[opacity,visibility] duration-300 ease-out motion-reduce:transition-none ${shownIf(!open)}`}>
            <Wok data-loop="swing" className="absolute top-[3%] right-0 w-28 md:right-[14%] md:w-48" />
            <Chili data-loop="wiggle" className="absolute top-[43%] right-2 w-20 md:right-0 md:w-36" />
            <RiceBowl data-loop="breathe-x" className="absolute right-0 bottom-[4%] w-24 md:right-[22%] md:w-44" />
          </div>

          <ol>
            {secretMenu.dishes.map((dish, i) => (
              <li key={dish.cn}>
                {/* avant la traduction, toucher un nom ouvre la carte ; après, il le montre en grand. Au clavier, seul le bouton ouvre */}
                <button
                  type="button"
                  onClick={() => (open ? setShown(dish) : unlock())}
                  tabIndex={open ? undefined : -1}
                  aria-hidden={!open}
                  aria-label={`${secretMenu.show.aria} ${dish.name}`}
                  className="group grid w-full cursor-pointer gap-x-8 gap-y-2 py-3 text-left focus-visible:outline-2 focus-visible:outline-paper md:grid-cols-[21rem_1fr] md:items-center md:py-4"
                >
                  <span data-cn lang="zh-Hans" className="font-cn text-[2.5rem] leading-none whitespace-nowrap md:text-[3.25rem]">
                    {dish.cn}
                  </span>
                  <span
                    style={{ transitionDelay: open ? `${120 + i * 45}ms` : undefined }}
                    className={`flex items-baseline justify-between gap-4 leading-[1.4] uppercase transition-[clip-path] duration-900 ease-[cubic-bezier(0.645,0.045,0.355,1)] motion-reduce:transition-none ${
                      open ? '[clip-path:inset(0_0_0_0)]' : '[clip-path:inset(0_100%_0_0)]'
                    }`}
                  >
                    {dish.name}
                    <span className="shrink-0 transition-transform duration-300 group-hover:-translate-x-1">→</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <ShowDishModal dish={shown} onClose={() => setShown(null)} />
    </section>
  )
}
