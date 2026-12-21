import { day } from '../../data/content'
import { PhotoFrame } from '../PhotoFrame'

/** Placement en quinconce (desktop) : décalage, largeur, format, légende à droite ou à gauche. */
const layout = [
  { place: 'md:ml-[30%] md:w-[56%]', ratio: 'aspect-[3/2]', right: false },
  { place: 'md:ml-[3%] md:w-[24%]', ratio: 'aspect-[3/4]', right: false },
  { place: 'md:ml-[36%] md:w-[52%]', ratio: 'aspect-[3/2]', right: true },
  { place: 'md:ml-[7%] md:w-[24%]', ratio: 'aspect-[3/4]', right: false },
  { place: 'md:ml-[20%] md:w-[58%]', ratio: 'aspect-[16/9]', right: true },
]

/** La journée en photos : de grands blancs entre elles, une légende courte sous chacune. */
export function Day() {
  return (
    <section aria-label="La journée à L'Hirondelle" className="mx-auto max-w-[1440px] px-6 py-20 md:px-10 md:py-28">
      <ol className="flex flex-col gap-16 md:gap-[18vh]">
        {day.map((item, i) => {
          const { place, ratio, right } = layout[i % layout.length]
          return (
            <li key={item.caption} className={`w-[86%] ${i % 2 ? 'self-end md:self-auto' : ''} ${place}`}>
              <figure>
                <div className={ratio}>
                  <PhotoFrame photo={item.photo} />
                </div>
                <figcaption className={`mt-3 text-sm text-ink ${right ? 'text-right' : ''}`}>{item.caption}</figcaption>
              </figure>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
