import { reviews } from '../../data/content'

const showGoogle = import.meta.env.DEV || !reviews.placeholderNote

/**
 * « Ils en parlent » sur le gris : titre à gauche, les mentions (influenceurs, presse) en grand,
 * puis les avis Google en colonnes. Tant que reviews.placeholderNote existe, ces avis sont marqués « Exemple » et ne s'affichent qu'en dev.
 */
export function Reviews() {
  return (
    <section id="avis" aria-labelledby="avis-title" className="bg-mist text-ink">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-6 py-14 md:grid-cols-[0.7fr_repeat(3,1fr)] md:gap-10 md:px-10 md:py-16">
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

        {reviews.mentions.map((m) => (
          <figure key={m.href} className="md:col-span-3">
            <blockquote className="max-w-[22ch] text-3xl leading-tight font-display font-light uppercase md:text-5xl">« {m.quote} »</blockquote>
            <figcaption className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-2">
              <span className="text-ink-soft">
                — {m.author}, {m.context}
              </span>
              <a
                href={m.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 uppercase tracking-[0.06em] text-cobalt"
              >
                {m.source}
                <span aria-hidden="true">↗</span>
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            </figcaption>
          </figure>
        ))}

        {showGoogle &&
          reviews.reviews.map((review, i) => (
            <figure key={i} className={`max-w-[34ch] ${i === 0 ? 'md:col-start-2' : ''}`}>
              <blockquote className="leading-relaxed">« {review.text} »</blockquote>
              <figcaption className="mt-3 text-sm text-ink-soft">
                —{' '}
                {review.href ? (
                  <a href={review.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-cobalt">
                    {review.author}
                    <span className="sr-only"> (nouvel onglet)</span>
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
          <span className="sr-only"> (nouvel onglet)</span>
        </a>
      </div>
    </section>
  )
}
