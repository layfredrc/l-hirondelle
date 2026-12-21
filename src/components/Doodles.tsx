import type { ReactNode, SVGProps } from 'react'

/**
 * Dessins au trait : un seul tracé, une seule épaisseur, couleur héritée (blanc sur le bleu, encre sur le papier).
 * Le filtre « main » déplace légèrement le tracé (feTurbulence) : le trait tremble comme à l'encre, sans fichier image.
 */
function Drawing({ id, viewBox, children, ...p }: SVGProps<SVGSVGElement> & { id: string; viewBox: string; children: ReactNode }) {
  return (
    <svg
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      overflow="visible"
      {...p}
    >
      <filter id={`main-${id}`} x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={id.length * 7} />
        <feDisplacementMap in="SourceGraphic" scale="2.6" />
      </filter>
      <g filter={`url(#main-${id})`}>{children}</g>
    </svg>
  )
}

export function Chili(p: SVGProps<SVGSVGElement>) {
  return (
    <Drawing id="chili" viewBox="0 0 130 80" {...p}>
      <path d="M10 10c6 0 12 4 14 12" />
      <path d="M16 26c4-6 14-8 20-2c2 3 0 6-4 7c-6 1-14-1-16-5z" />
      <path d="M22 24l3 4M28 22l2 5" />
      <path d="M34 24c18 0 40 10 60 26c10 8 20 14 28 16c2 1 2 4-1 4c-18 2-44-6-66-18c-10-6-18-14-21-21" />
      {/* nervure et hachures d'ombre sous la gousse */}
      <path d="M42 29c16 4 32 12 46 22c8 6 16 10 24 13" />
      <path d="M50 40l3-4M60 45l3-4M70 51l3-4M80 56l3-4M90 61l3-4" />
    </Drawing>
  )
}

export function RiceBowl(p: SVGProps<SVGSVGElement>) {
  return (
    <Drawing id="rice-bowl" viewBox="0 0 130 112" {...p}>
      <path d="M12 56h96c0 26-20 42-48 42S12 82 12 56z" />
      <path d="M14 61h92" />
      <path d="M44 98v6h32v-6" />
      <path d="M22 56c6-14 20-22 38-22s32 8 38 22" />
      {/* grains de riz */}
      <path d="M36 46l4-2M48 40l4-1M62 38l4 1M74 42l4 2M84 48l3 2M42 52l4-1M56 47l4 0M70 50l4 1" />
      <path d="M72 6l40 46M84 2l38 44" />
      <path d="M48 28c-6-6 6-10 0-18M62 26c-6-6 6-10 0-18" />
      {/* décor du bol */}
      <path d="M26 72c4 4 8 4 12 0s8-4 12 0 8 4 12 0 8-4 12 0 8 4 12 0" />
    </Drawing>
  )
}

export function Wok(p: SVGProps<SVGSVGElement>) {
  return (
    <Drawing id="wok" viewBox="0 0 200 96" {...p}>
      <path d="M8 40h144c-8 26-38 42-72 42S16 66 8 40z" />
      <path d="M10 44h140" />
      {/* manche et ses deux rivets */}
      <path d="M150 42l42-12M152 50l42-12" />
      <circle cx="156" cy="44" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="162" cy="43" r="1.6" fill="currentColor" stroke="none" />
      {/* anse en face */}
      <path d="M8 46c-6 0-8 6-4 8" />
      {/* contenu qui saute, et vapeur */}
      <path d="M52 34c6-8 16-10 24-6M84 30c6-6 16-6 22 0M66 24c2-3 6-3 8 0" />
      <path d="M62 18c-5-5 5-8 0-14M90 16c-5-5 5-8 0-14M118 20c-5-5 5-8 0-14" />
      {/* hachures du culot */}
      <path d="M44 62l6 6M60 66l6 6M76 68l6 6M92 68l6 6M108 64l6 6" />
    </Drawing>
  )
}

export function Swallow(p: SVGProps<SVGSVGElement>) {
  return (
    <Drawing id="swallow" viewBox="0 0 200 120" {...p}>
      {/* bec, tête, dos et ventre */}
      <path d="M6 52l14-3l-12 7" />
      <path d="M20 49c4-6 12-8 18-5" />
      <path d="M38 44c14-2 32 2 48 8c16 6 30 9 44 10" />
      <path d="M20 56c10 8 26 10 42 8c20-2 44-2 68 0" />
      <circle cx="28" cy="50" r="1.7" fill="currentColor" stroke="none" />
      {/* gorge */}
      <path d="M24 56c4 2 8 2 12 0" />
      {/* queue fourchue : deux longs filets */}
      <path d="M130 62c22-2 44-8 66-20" />
      <path d="M130 64c20 4 40 14 58 28" />
      <path d="M138 62l10 3" />
      {/* aile haute, balayée vers l'arrière, avec ses rémiges */}
      <path d="M54 46c12-20 38-36 84-42c-28 12-46 28-56 48" />
      <path d="M74 36c14-10 32-18 52-24M68 42c12-8 26-14 42-20M84 30l8-6M100 20l8-5" />
      {/* aile basse, en fuite */}
      <path d="M70 62c14 18 34 32 66 40c-22-12-36-26-44-40" />
      <path d="M86 72c12 8 24 14 38 20" />
    </Drawing>
  )
}
