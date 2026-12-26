import { Act5Footer } from './components/acts/Act5Footer'
import { Nav } from './components/Nav'
import { PhotoFrame } from './components/PhotoFrame'
import { SmoothScroll } from './components/SmoothScroll'
import { SpiceGauge } from './components/SpiceGauge'
import { fullMenu, type MenuItem, order, orderHref } from './data/content'

// sections encore vides (en attente de Jing & Chen) : masquées
const sections = fullMenu.sections.filter((section) => section.items.length > 0)
const photos = sections.flatMap((section) => (section.photo ? [section.photo] : []))

/** Une rangée : nom en gras et prix sur la même ligne (mobile compris), chinois dessous, puis la description, plus claire. */
function DishRow({ item, as: Name = 'h3' }: { item: MenuItem; as?: 'h3' | 'h4' }) {
  return (
    <li>
      <div className="flex items-baseline justify-between gap-x-5">
        <Name className="font-sans text-base leading-[1.4] font-bold uppercase">{item.name}</Name>
        <p className={`shrink-0 whitespace-nowrap tabular-nums ${item.price ? 'leading-[1.4] font-bold' : 'text-sm leading-[1.6] text-ink-soft'}`}>
          {item.price ?? fullMenu.priceTbc}
        </p>
      </div>
      {item.cn && (
        <p lang="zh-Hans" className="mt-1 font-cn text-xl leading-[1.3] text-cobalt">
          {item.cn}
        </p>
      )}
      {item.note && <p className="mt-1.5 leading-[1.4] text-ink-soft lg:pr-24">{item.note}</p>}
      {item.courses?.map((course) => (
        <div key={course.label} className="mt-5 leading-[1.5]">
          <p className="text-sm leading-[1.6] tracking-[0.06em] text-cobalt uppercase">{course.label}</p>
          <ul className="mt-1">
            {course.choices.map((choice) => (
              <li key={choice}>{choice}</li>
            ))}
          </ul>
        </div>
      ))}
      {item.spice !== undefined && (
        <div className={item.spice > 0 ? 'mt-2' : undefined}>
          <SpiceGauge level={item.spice} className="h-5" />
        </div>
      )}
    </li>
  )
}

type Section = (typeof sections)[number]

/** Les lignes d'une section ; boissons et vins, plus nombreux, se suivent par groupe et plus serrés. */
function SectionItems({ section }: { section: Section }) {
  const groups = [...new Set(section.items.map((item) => item.group))]
  return groups.map((group) => (
    <div key={group ?? section.id} className={group ? 'mt-10 first-of-type:mt-7' : 'mt-7'}>
      {group && <h3 className="text-xl leading-[1.2] text-cobalt uppercase md:text-2xl">{group}</h3>}
      <ul className={group ? 'mt-5 space-y-5' : 'space-y-9'}>
        {section.items.filter((item) => item.group === group).map((item) => (
          <DishRow key={`${item.name} ${item.price}`} item={item} as={group ? 'h4' : 'h3'} />
        ))}
      </ul>
    </div>
  ))
}

/**
 * La carte (/carte/), page Menu de Fleur : écran partagé, photos collées à gauche (une seule chez Fleur ; ici chacune
 * glisse sur la précédente, CSS seul), carte à droite, sur gris. Mobile : chaque photo passe au-dessus du titre de sa
 * section (Fleur n'en a pas). Aucune animation (Fleur n'en a pas ici).
 * Mesures : docs/fleur-audit.md §3, sauf la hiérarchie des textes, plus contrastée que Fleur (demande du client, 26/12/2026) :
 * grand titre de section souligné d'un filet, noms et prix en gras, descriptions plus claires.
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
          <h1 className="text-[44px] leading-[1.1] uppercase md:text-[clamp(48px,4.4vw,72px)]">{fullMenu.title}</h1>
          <p className="mt-3 text-sm leading-[1.4] md:text-base md:leading-[1.4]">{fullMenu.lede}</p>
          <a href={orderHref} className="mt-3 inline-flex min-h-11 items-center uppercase tracking-[0.06em] text-cobalt underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt">
            {order.link}&nbsp;<span aria-hidden="true">→</span>
          </a>
          <div className="mt-10 space-y-20 md:mt-14 md:space-y-24">
            {sections.map((section) => (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-titre`}>
                {section.photo && (
                  <div className="-mx-5 mb-8 aspect-[4/3] md:hidden">
                    <PhotoFrame photo={section.photo} />
                  </div>
                )}
                <h2 id={`${section.id}-titre`} className="border-b border-ink pb-3 text-[clamp(24px,7.6vw,32px)] leading-[1.15] uppercase md:text-[clamp(28px,2.8vw,44px)]">
                  {section.label}
                </h2>
                <SectionItems section={section} />
                {section.mention && <p className="mt-8 text-sm leading-[1.6] text-ink-soft">{section.mention}</p>}
              </section>
            ))}
          </div>
        </div>
      </main>
      <Act5Footer page="carte" />
    </SmoothScroll>
  )
}
