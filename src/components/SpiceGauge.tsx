import type { SpiceLevel } from '../data/content'

/** Jauge de piment : piment-icone.png (détouré, jamais de multiply) répété 1 à 3 fois. */
export function SpiceGauge({ level, className = 'h-9' }: { level: SpiceLevel; className?: string }) {
  // 0 : aucune icône (« Zéro piment »), la jauge reste annoncée aux lecteurs d'écran
  if (level === 0) return <p className="sr-only">Piment : 0 sur 3</p>
  return (
    <p className="flex items-center gap-1">
      <span className="sr-only">Piment : {level} sur 3</span>
      {Array.from({ length: level }, (_, i) => (
        <img
          key={i}
          src="/assets/piment-icone.png"
          alt=""
          width={158}
          height={160}
          loading="lazy"
          decoding="async"
          className={`w-auto ${className}`}
        />
      ))}
    </p>
  )
}
