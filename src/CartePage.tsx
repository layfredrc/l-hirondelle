import { Act5Footer } from './components/acts/Act5Footer'
import { Nav } from './components/Nav'
import { PhotoFrame } from './components/PhotoFrame'
import { SmoothScroll } from './components/SmoothScroll'
import { SpiceGauge } from './components/SpiceGauge'
import { fullMenu, type MenuItem } from './data/content'
import { locale } from './lib/locale'

// sections encore vides (en attente de Jing & Chen) : masquées
const sections = fullMenu.sections.filter((section) => section.items.length > 0)
const photos = sections.flatMap((section) => (section.photo ? [section.photo] : []))

/** Une rangée : nom, description, prix à droite ; sur mobile le prix passe sous la description (comme Fleur). */
function DishRow({ item }: { item: MenuItem }) {
  return (
    <li className="md:grid md:grid-cols-[1fr_auto] md:gap-x-4 md:py-4">
      <div>
        <h3 className="font-sans text-base leading-[1.4] uppercase">
          {/* le nom de la langue lue d'abord : le français puis le chinois, ou l'inverse sur /zh/ (en plus grand) */}
          {locale === 'fr' || !item.cn ? item.name : null}
          {item.cn && (
            <>
              {' '}
              <span lang="zh-Hans" className={`font-cn whitespace-nowrap text-cobalt ${locale === 'zh' ? 'mr-3 text-2xl leading-none' : 'text-xl leading-[0]'}`}>
                {item.cn}
              </span>
            </>
          )}
          {locale === 'zh' && item.cn && (
            <span lang="fr" className="text-sm text-ink-soft max-md:mt-1 max-md:block">
              {item.name}
            </span>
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
 * La carte (/carte/), page Menu de Fleur : écran partagé, photos collées à gauche (une seule chez Fleur ; ici chacune
 * glisse sur la précédente, CSS seul), carte à droite, sur gris. Mobile : chaque photo passe au-dessus du titre de sa
 * section (Fleur n'en a pas). Aucune animation (Fleur n'en a pas ici).
 * Mesures : docs/fleur-audit.md §3.
 */
export function CartePage() {
  return (
    <SmoothScroll>
      <Nav page="carte" />
      <main className="bg-mist pt-14 text-ink md:grid md:grid-cols-2 md:pt-16">
        {/* la carte donne la hauteur, les photos la remplissent (calque absolu) ; étiquette en haut : jamais rognée par la fin de la carte */}
        <div className="relative max-md:hidden">
          <div className="absolute inset-0 overflow-clip">
            {photos.map((photo) => (
              <div key={photo.subject} className="sticky top-16 h-[calc(100svh-4rem)] [&_span]:top-2 [&_span]:bottom-auto">
                <PhotoFrame photo={photo} />
              </div>
            ))}
          </div>
        </div>
        <div className="px-5 pt-5 pb-15 md:px-10 md:pb-[50px]">
          <h1 className="text-[28px] leading-[1.25] uppercase md:text-[33px]">{fullMenu.title}</h1>
          <p className="mt-1 text-sm leading-[1.4] md:text-base md:leading-[1.4]">{fullMenu.lede}</p>
          <div className="mt-10 space-y-15 md:space-y-[30px]">
            {sections.map((section) => (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-titre`}>
                {section.photo && (
                  <div className="-mx-5 mb-8 aspect-[4/3] md:hidden">
                    <PhotoFrame photo={section.photo} />
                  </div>
                )}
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
