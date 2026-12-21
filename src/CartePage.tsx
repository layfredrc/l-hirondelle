import { Act5Footer } from './components/acts/Act5Footer'
import { Nav } from './components/Nav'
import { PhotoFrame } from './components/PhotoFrame'
import { SmoothScroll } from './components/SmoothScroll'
import { SpiceGauge } from './components/SpiceGauge'
import { fullMenu, type MenuItem } from './data/content'

// sections encore vides (en attente de Jing & Chen) : masquées
const sections = fullMenu.sections.filter((section) => section.items.length > 0)

/** Une rangée : nom, description, prix à droite ; sur mobile le prix passe sous la description (comme Fleur). */
function DishRow({ item }: { item: MenuItem }) {
  return (
    <li className="md:grid md:grid-cols-[1fr_auto] md:gap-x-4 md:py-4">
      <div>
        <h3 className="font-sans text-base leading-[1.4] uppercase">
          {item.name}
          {item.cn && (
            <>
              {' '}
              <span lang="zh-Hans" className="font-cn text-xl leading-[0] whitespace-nowrap text-cobalt">
                {item.cn}
              </span>
            </>
          )}
        </h3>
        {item.note && <p className="mt-3 leading-[1.4]">{item.note}</p>}
        {item.spice !== undefined && (
          <div className={item.spice > 0 ? 'mt-3' : undefined}>
            <SpiceGauge level={item.spice} className="h-5" />
          </div>
        )}
      </div>
      <p className={`whitespace-nowrap tabular-nums max-md:mt-3 ${item.price ? 'leading-[1.4]' : 'text-sm leading-[1.6] text-ink-soft'}`}>
        {item.price ?? fullMenu.priceTbc}
      </p>
    </li>
  )
}

/**
 * La carte (/carte/), page Menu de Fleur : écran partagé, photo d'un écran de haut collée à gauche,
 * carte à droite, sur gris. Mobile : pas de photo. Aucune animation (Fleur n'en a pas ici).
 * Mesures : docs/fleur-audit.md §3.
 */
export function CartePage() {
  return (
    <SmoothScroll>
      <Nav page="carte" />
      <main className="bg-mist pt-14 text-ink md:grid md:grid-cols-2 md:pt-16">
        <div className="max-md:hidden">
          <div className="sticky top-0 h-svh">
            {/* étiquette « Photo à venir » au centre : en bas, elle serait sous la ligne de flottaison à l'arrivée */}
            <PhotoFrame photo={fullMenu.photo} className="items-center! justify-center" />
          </div>
        </div>
        <div className="px-5 pt-5 pb-15 md:px-10 md:pb-[50px]">
          <h1 className="text-[28px] leading-[1.25] uppercase md:text-[33px]">{fullMenu.title}</h1>
          <p className="mt-1 text-sm leading-[1.4] md:text-base md:leading-[1.4]">{fullMenu.lede}</p>
          <div className="mt-10 space-y-15 md:space-y-[30px]">
            {sections.map((section) => (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-titre`}>
                <h2 id={`${section.id}-titre`} className="text-base leading-[1.4] uppercase md:text-xl md:leading-[1.25]">
                  {section.label}
                </h2>
                <ul className="mt-5 max-md:space-y-[42px]">
                  {section.items.map((item) => (
                    <DishRow key={item.name} item={item} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Act5Footer page="carte" />
    </SmoothScroll>
  )
}
