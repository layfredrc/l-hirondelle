import type { Photo } from '../data/content'

const keepClass = { top: 'object-top', bottom: 'object-[50%_92%]' }

/**
 * Photo du shooting, recadrée en `object-cover`. Sans `src`, un emplacement marqué « Photo à venir »
 * (hachures neutres + sujet attendu) : le visiteur ne prend jamais un vide pour une vraie photo.
 */
export function PhotoFrame({ photo, className = '' }: { photo: Photo; className?: string }) {
  if (photo.src) {
    const img = <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" className={`block size-full object-cover ${photo.keep ? keepClass[photo.keep] : ''} ${className}`} />
    if (!photo.stock) return img
    // photo d'emprunt : jamais présentée comme la maison
    return (
      <div className="relative size-full">
        {img}
        <span className="absolute bottom-2 left-2 bg-paper px-1.5 py-0.5 text-[10px] whitespace-nowrap text-ink-soft md:px-2 md:text-xs">
          Photo d’illustration
          {photo.credit && (
            <>
              {' · '}
              <a href={photo.credit.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-cobalt focus-visible:outline-2 focus-visible:outline-current">
                {photo.credit.text}
              </a>
            </>
          )}
        </span>
      </div>
    )
  }
  return (
    <div
      role="img"
      aria-label={`Photo à venir : ${photo.subject}`}
      className={`flex size-full items-end bg-[repeating-linear-gradient(135deg,#f3e8cf_0_14px,#f8eed9_14px_28px)] p-4 ${className}`}
    >
      <span className="bg-paper px-2 py-1 text-sm text-ink-soft">Photo à venir · {photo.subject}</span>
    </div>
  )
}
