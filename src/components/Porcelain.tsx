import { useId } from 'react'

/**
 * Formes de porcelaine bleu et blanc, peintes à l'encre : un léger déplacement (feTurbulence)
 * fait trembler les traits comme un pinceau, rien n'est un cercle vectoriel net.
 */

/** Filtre « main de peintre » : les traits ondulent de quelques unités. */
function Wobble({ id, scale = 2.2, seed = 3 }: { id: string; scale?: number; seed?: number }) {
  return (
    <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed={seed} />
      <feDisplacementMap in="SourceGraphic" scale={scale} />
    </filter>
  )
}

/**
 * Assiette qinghua vue de dessus : glaçure teintée, double filet de bord, bande de lavis.
 * Décor : aria-hidden, à poser derrière une aquarelle (qui garde son multiply).
 */
export function Plate({ className = '', seed = 3 }: { className?: string; seed?: number }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 400 400" aria-hidden="true" className={className}>
      <defs>
        <Wobble id={`w${id}`} seed={seed} />
        <radialGradient id={`g${id}`} cx="42%" cy="38%" r="65%">
          <stop offset="0" stopColor="#fbfcfd" />
          <stop offset="0.7" stopColor="var(--color-glaze)" />
          <stop offset="1" stopColor="#dfe6f0" />
        </radialGradient>
      </defs>
      <g filter={`url(#w${id})`}>
        <circle cx="200" cy="200" r="194" fill={`url(#g${id})`} />
        {/* aile de l'assiette : lavis dilué entre deux filets */}
        <circle cx="200" cy="200" r="178" fill="none" stroke="var(--color-wash)" strokeWidth="14" strokeOpacity="0.45" />
        <circle cx="200" cy="200" r="192" fill="none" stroke="var(--color-cobalt)" strokeWidth="2.2" strokeOpacity="0.75" />
        <circle cx="200" cy="200" r="186" fill="none" stroke="var(--color-cobalt)" strokeWidth="0.9" strokeOpacity="0.55" />
        <circle cx="200" cy="200" r="168" fill="none" stroke="var(--color-cobalt)" strokeWidth="1.1" strokeOpacity="0.6" />
        {/* fond du bassin, à peine marqué */}
        <circle cx="200" cy="200" r="118" fill="none" stroke="var(--color-wash)" strokeWidth="1" strokeOpacity="0.6" />
      </g>
    </svg>
  )
}

/** Coup de pinceau horizontal : attaque appuyée, queue qui s'effile et se sèche. */
export function BrushRule({ className = '', seed = 5 }: { className?: string; seed?: number }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 600 24" preserveAspectRatio="none" aria-hidden="true" className={className}>
      <defs>
        <filter id={`b${id}`} x="-2%" y="-60%" width="104%" height="220%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02 0.6" numOctaves="3" seed={seed} />
          <feDisplacementMap in="SourceGraphic" scale="5" />
        </filter>
        <linearGradient id={`d${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.95" />
          <stop offset="0.65" stopColor="currentColor" stopOpacity="0.6" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <path
        filter={`url(#b${id})`}
        fill={`url(#d${id})`}
        d="M4 13 C 20 4, 60 5, 140 7 S 380 9, 596 12 C 420 15, 260 17, 140 18 S 18 21, 4 13 Z"
      />
    </svg>
  )
}

/**
 * Frise 回纹 (méandre carré) des bords de porcelaine, répétée sur toute la largeur.
 * `currentColor` : la couleur vient du parent (cobalt sur la glaçure, lavis sur la nuit).
 */
export function Meander({ className = '' }: { className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg aria-hidden="true" className={className} width="100%" height="28">
      <defs>
        <pattern id={`m${id}`} width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M2 26 V2 H26 V22 H8 V8 H20 V16 H14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
        </pattern>
      </defs>
      <line x1="0" x2="100%" y1="0.75" y2="0.75" stroke="currentColor" strokeWidth="1.5" />
      <rect y="0" width="100%" height="28" fill={`url(#m${id})`} />
      <line x1="0" x2="100%" y1="27.25" y2="27.25" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}
