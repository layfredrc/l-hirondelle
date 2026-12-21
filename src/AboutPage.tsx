import { useRef, useState } from 'react'
import { FullMenuModal } from './components/FullMenuModal'
import { Nav } from './components/Nav'
import { PhotoFrame } from './components/PhotoFrame'
import { SmoothScroll } from './components/SmoothScroll'
import { Chili, RiceBowl } from './components/Doodles'
import { Act5Footer } from './components/acts/Act5Footer'
import { about, aboutKitchen, nav } from './data/content'
import { loopDrawings, useMotion } from './lib/motion'

/** Colonnes de la page About de Fleur, mesurées à 1440 px (450 / 495 / 495), en proportions. */
const gridClass = 'mx-auto grid max-w-[1440px] md:grid-cols-[450fr_495fr_495fr]'
/** Marge de 22,5 px et photo de 450 px dans une colonne de 495 ; colonne de texte de 405 px. */
const cellClass = 'px-5 md:pr-0 lg:pl-[4.6%]'
const textClass = 'md:max-w-[25.35rem]'

/** « À propos » (/a-propos/) : les deux sections de la page About de Fleur, sur gris. Seuls les deux dessins bougent (breathe vertical ±25 px). */
export function AboutPage() {
  const ref = useRef<HTMLElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  useMotion(ref, loopDrawings)

  return (
    <SmoothScroll>
      <Nav page="a-propos" onOpenMenu={() => setMenuOpen(true)} />
      <main ref={ref} className="overflow-hidden bg-mist text-ink">
        <section aria-labelledby="a-propos-title" className={`${gridClass} pt-[120px] pb-14 md:pt-[135px] md:pb-[185px]`}>
          <div className="px-5 md:pr-6 lg:pl-[5%]">
            <h1 id="a-propos-title" className="text-[28px] leading-[1.15] text-balance uppercase lg:text-[37px]">
              {about.title}
            </h1>
            <p className="mt-5 max-w-[18rem] font-display text-[17px] leading-[1.4] font-light text-balance uppercase md:text-xl md:leading-[1.4]">{about.subtitle}</p>
          </div>

          <div className={`${cellClass} mt-[30px] md:mt-0`}>
            <div className="aspect-[340/400] md:aspect-[450/626] md:w-[95.3%]">
              <PhotoFrame photo={about.portrait} />
            </div>
          </div>

          <div className={`${cellClass} mt-[30px] md:mt-[42px] md:pr-6`}>
            <div className={textClass}>
              {about.text.map((p) => (
                <p key={p} className="leading-[1.4] not-first:mt-[1.4em]">
                  {p}
                </p>
              ))}
              <a
                href="/#reserver"
                className="group mt-5 inline-flex h-11 items-center gap-3 text-lg uppercase tracking-[0.06em] text-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
              >
                {nav.reserveLabel}
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </a>
              {/* le conteneur respire, le dessin garde son inclinaison (GSAP absorberait un `rotate` CSS posé sur l'élément animé) */}
              <span data-loop="breathe-y" data-loop-range="25" aria-hidden="true" className="mt-6 ml-auto block w-fit md:mt-10">
                <Chili className="w-28 rotate-[28deg] md:w-32" />
              </span>
            </div>
          </div>
        </section>

        <section aria-labelledby="cuisine-title" className={`${gridClass} pt-5 pb-[60px] md:min-h-[926px] md:pt-[23px] md:pb-[100px]`}>
          <div className="px-5 md:pr-6 lg:pl-[5%]">
            <h2 id="cuisine-title" className="text-[17px] leading-[1.4] uppercase md:text-xl md:leading-[1.4]">
              {aboutKitchen.title}
            </h2>
            <RiceBowl data-loop="breathe-y" data-loop-range="25" className="mt-9 w-[102px] md:mt-[46px] md:w-[139px]" />
          </div>

          <div className={`${cellClass} mt-5 flex flex-col gap-10 max-md:order-last md:mt-0 md:gap-[60px] md:pr-6`}>
            {aboutKitchen.blocks.map((b) => (
              <div key={b.name} className={textClass}>
                <h3 className="font-sans text-lg leading-[1.4] font-normal uppercase">{b.name}</h3>
                <p className="mt-2.5 leading-[1.4]">{b.text}</p>
              </div>
            ))}
          </div>

          <div className={`${cellClass} mt-9 md:mt-0`}>
            <div className="aspect-[340/400] md:aspect-[450/634] md:w-[95.3%]">
              <PhotoFrame photo={aboutKitchen.photo} />
            </div>
          </div>
        </section>
      </main>
      <Act5Footer page="a-propos" />
      <FullMenuModal open={menuOpen} onClose={() => setMenuOpen(false)} />
    </SmoothScroll>
  )
}
