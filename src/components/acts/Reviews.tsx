import { useEffect, useRef } from 'react'
import { reviews, reviewsVisual, roomPhoto } from '../../data/content'
import { PhotoFrame } from '../PhotoFrame'
import { floatIn, revealIn, useMotion } from '../../lib/motion'

const showGoogle = import.meta.env.DEV || !reviews.placeholderNote
const reels = reviews.mentions.filter((m) => m.embed)

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } }
  }
}

/** Charge embed.js une seule fois, puis lui fait remplacer chaque blockquote `.instagram-media` par le lecteur. */
function processInstagramEmbeds() {
  if (window.instgrm) return window.instgrm.Embeds.process()
  if (document.getElementById('instagram-embed-js')) return // déjà en cours : le script traite la page à son chargement
  const script = document.createElement('script')
  script.id = 'instagram-embed-js'
  script.async = true
  script.src = 'https://www.instagram.com/embed.js'
  document.body.appendChild(script)
}

/**
 * Le code d'intégration officiel d'Instagram : embed.js remplace le blockquote par l'iframe et la dimensionne lui-même
 * (une iframe `/embed/` posée à la main passe en mode « encadré » et décale la vidéo).
 * Le blockquote est injecté en HTML : React ne réconcilie pas ce que embed.js remplace.
 */
function ReelEmbed({ mention }: { mention: (typeof reels)[number] }) {
  useEffect(processInstagramEmbeds, [])
  const permalink = mention.href.replace(/"/g, '&quot;')
  return (
    <figure>
      <div
        className="[&_.instagram-media]:!m-0 [&_.instagram-media]:!w-full [&_.instagram-media]:!min-w-0 [&_.instagram-media]:!rounded-none [&_.instagram-media]:!shadow-none"
        dangerouslySetInnerHTML={{
          __html: `<blockquote class="instagram-media" data-instgrm-permalink="${permalink}" data-instgrm-version="14"><a href="${permalink}" target="_blank" rel="noopener noreferrer">${mention.source}, ${mention.author}</a></blockquote>`,
        }}
      />
      <figcaption className="mt-3 text-sm text-ink-soft">
        <a href={mention.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-cobalt">
          {mention.source}
          <span className="sr-only"> (nouvel onglet)</span>
        </a>
      </figcaption>
    </figure>
  )
}

/**
 * « Ils en parlent » sur le gris (Témoignages de Fleur) : titre et lien Google sur une ligne, les quatre reels dessous
 * (Guide Ultime, Chi Fan Paris, Rototo, Alicia Dorey ; deux par deux sous `xl`, le lecteur Instagram a besoin de place), puis les avis Google en dessous. Tant que reviews.placeholderNote existe, les avis sont des emplacements visibles en dev seulement.
 * En tête, le visuel pleine largeur de Fleur (1440 × 594, 390 × 231) : la salle quand elle existe, sinon les montagnes à l'encre.
 */
export function Reviews() {
  const ref = useRef<HTMLElement>(null)
  // E9 : les colonnes montent ensemble, lentement, après un temps
  useMotion(ref, (root) => {
    revealIn(root.querySelector('h2')!) // E7, comme « Ce qu'on sert » et la Carte Secrète
    floatIn(root.querySelectorAll('figure'), root, { duration: 1.2, delay: 0.4 })
  })
  return (
    <section ref={ref} id="avis" aria-labelledby="avis-title" className="relative bg-mist text-ink">
      <div className="aspect-[390/231] w-full overflow-hidden md:aspect-[1440/594]">
        {roomPhoto.src ? <PhotoFrame photo={roomPhoto} /> : <img src={reviewsVisual.src} alt={reviewsVisual.alt} loading="lazy" decoding="async" className="block size-full object-cover object-[22%_100%] md:object-bottom" />}
      </div>
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 pt-10 pb-14 md:grid-cols-2 md:gap-x-6 md:px-6 md:pt-11 md:pb-16 xl:grid-cols-4">
        <div className="flex flex-col items-start gap-3 md:col-span-full md:flex-row md:flex-wrap md:items-baseline md:justify-between">
          <h2 id="avis-title" className="text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.05] uppercase">
            {reviews.title}
          </h2>
          {showGoogle && (
            <p className="text-ink-soft tabular-nums">
              {reviews.rating.score} / 5 · {reviews.rating.count} {reviews.rating.source}
            </p>
          )}
          {showGoogle && reviews.placeholderNote && <p className="text-sm text-vermilion">{reviews.placeholderNote}</p>}
          <a
            href={reviews.cta.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block py-3 text-base uppercase tracking-[0.06em] text-cobalt underline-offset-4 hover:underline"
          >
            {reviews.cta.label}
            <span aria-hidden="true">{'\u00a0'}↗</span>
            <span className="sr-only"> (nouvel onglet)</span>
          </a>
        </div>

        {reels.map((mention) => (
          <ReelEmbed key={mention.href} mention={mention} />
        ))}

        {/* les avis Google passent sous les reels, alignés sur leurs colonnes */}
        {showGoogle && (
          <div className="grid gap-10 md:col-span-full md:grid-cols-2 md:gap-x-6 xl:grid-cols-4">
            {reviews.reviews.map((review, i) => (
              <figure key={i} className="max-w-[34ch]">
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
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
