import { invitation, reviews } from '../../data/content'

/**
 * Preuve sociale, juste avant le footer : note Google + trois avis courts, sur papier tamisé,
 * la théière (« le thé est déjà chaud ») en signature. Avis = exemples marqués tant que
 * les vrais avis Google Maps ne sont pas fournis (reviews.placeholderNote).
 */
export function Reviews() {
  return (
    <section id="avis" aria-labelledby="avis-title" className="vignette py-[10vh] md:py-[12vh]">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div className="flex items-end gap-5">
            {/* bg-paper : le multiply doit avoir du papier dessous */}
            <span className="w-16 shrink-0 bg-paper md:w-20">
              <img
                src={invitation.teapot.src}
                width={invitation.teapot.width}
                height={invitation.teapot.height}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-auto w-full mix-blend-multiply"
              />
            </span>
            <h2 id="avis-title" className="font-serif text-[clamp(2.25rem,4vw,3.75rem)] leading-none font-medium tracking-[-0.02em] text-cobalt">
              {reviews.title}
            </h2>
          </div>
          <p className="font-serif text-xl text-ink">
            <span className="text-3xl font-medium text-cobalt tabular-nums md:text-4xl">{reviews.rating.score}</span>
            <span className="text-ink-soft"> / 5 · {reviews.rating.count} {reviews.rating.source}</span>
          </p>
        </header>

        <ul className="mt-10 grid gap-y-8 md:mt-14 md:grid-cols-3 md:divide-x md:divide-cobalt/15">
          {reviews.reviews.map((review, i) => (
            <li key={i} className="border-t border-cobalt/15 pt-6 md:border-t-0 md:px-8 md:pt-0 md:first:pl-0 md:last:pr-0">
              <figure>
                <blockquote className="font-serif text-2xl leading-snug italic text-ink">« {review.text} »</blockquote>
                <figcaption className="mt-4 font-caps text-base font-semibold tracking-[0.04em] text-ink-muted">
                  {review.author}
                  <span className="mt-1 block font-serif text-sm font-normal tracking-normal text-vermilion italic">{reviews.placeholderNote}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>

        <a
          href={reviews.cta.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative mt-10 inline-flex h-11 items-center font-caps text-base font-semibold tracking-[0.04em] text-cobalt md:mt-12 md:text-lg"
        >
          {reviews.cta.label}
          <span aria-hidden="true">&nbsp;↗</span>
          <span className="sr-only"> (nouvel onglet)</span>
          <span aria-hidden="true" className="absolute inset-x-0 bottom-2 h-px origin-left bg-cobalt/30 transition-colors duration-500 group-hover:bg-vermilion" />
        </a>
      </div>
    </section>
  )
}
