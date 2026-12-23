import { useRef } from 'react'
import { reviews, reviewsVisual, roomPhoto, ui } from '../../data/content'
import { PhotoFrame } from '../PhotoFrame'
import { floatIn, useMotion } from '../../lib/motion'

const showGoogle = import.meta.env.DEV || !reviews.placeholderNote

/**
 * « Ils en parlent » sur le gris : titre à gauche, les avis Google en colonnes
 * (la mention presse/influenceur est épinglée au-dessus de « La journée », cf. Day). Tant que reviews.placeholderNote existe, ces avis sont marqués « Exemple » et ne s'affichent qu'en dev :
 * en production restent le visuel, le titre et le lien vers les avis Google.
 * En tête, le visuel pleine largeur de Fleur (1440 × 594, 390 × 231) : la salle quand elle existe, sinon les montagnes à l'encre.
 */
export function Reviews() {
  const ref = useRef<HTMLElement>(null)
  // E9 : les colonnes montent ensemble, lentement, après un temps
  useMotion(ref, (root) => floatIn(root.querySelectorAll('figure'), root, { duration: 1.2, delay: 0.4 }))
  return (
    <section ref={ref} id="avis" aria-labelledby="avis-title" className="relative bg-mist text-ink">
      <div className="aspect-[390/231] w-full overflow-hidden md:aspect-[1440/594]">
        {roomPhoto.src ? <PhotoFrame photo={roomPhoto} /> : <img src={reviewsVisual.src} alt={reviewsVisual.alt} loading="lazy" decoding="async" className="block size-full object-cover object-[22%_100%] md:object-bottom" />}
      </div>
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 pt-10 pb-14 md:grid-cols-[0.7fr_repeat(3,1fr)] md:gap-10 md:px-6 md:pt-11 md:pb-16">
        <div>
          <h2 id="avis-title" className="text-xl uppercase">
            {reviews.title}
          </h2>
          {showGoogle && (
            <p className="mt-3 text-ink-soft tabular-nums">
              {reviews.rating.score} / 5 · {reviews.rating.count} {reviews.rating.source}
            </p>
          )}
        </div>

        {showGoogle &&
          reviews.reviews.map((review, i) => (
            <figure key={i} className="max-w-[34ch]">
              <blockquote className="leading-relaxed">{ui.quotes[0]}{review.text}{ui.quotes[1]}</blockquote>
              <figcaption className="mt-3 text-sm text-ink-soft">
                —{' '}
                {review.href ? (
                  <a href={review.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-cobalt">
                    {review.author}
                    <span className="sr-only"> {ui.newTab}</span>
                  </a>
                ) : (
                  review.author
                )}
                {reviews.placeholderNote && <span className="mt-1 block text-vermilion">{reviews.placeholderNote}</span>}
              </figcaption>
            </figure>
          ))}

        <a
          href={reviews.cta.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex h-11 items-center gap-3 text-base uppercase tracking-[0.06em] text-cobalt md:col-start-2"
        >
          {reviews.cta.label}
          <span aria-hidden="true">↗</span>
          <span className="sr-only"> {ui.newTab}</span>
        </a>
      </div>
    </section>
  )
}
