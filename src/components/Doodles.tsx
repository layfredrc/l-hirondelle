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
    <Drawing id="chili" viewBox="0 0 130 90" {...p}>
      {/* gousse : épaule arrondie, ventre plein, pointe en crochet */}
      <path d="M40 22C64 18 92 28 108 48C116 58 120 70 116 82C108 70 96 60 82 54C66 48 50 46 40 44C33 42 31 25 40 22Z" />
      {/* couture de la collerette, queue qui part en arc */}
      <path d="M44 22c-4 6-4 15 0 22" />
      <path d="M40 33c-8-2-14-8-15-16c0-5 2-9 6-12" />
      {/* un seul reflet : le brillant de la peau */}
      <path d="M56 28c18 0 34 8 46 22" />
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
    <Drawing id="swallow" viewBox="0 0 200 140" {...p}>
      {/* posée de profil, comme sur l'enseigne de la devanture : tête ronde, petit bec, poitrine ; l'aile fait le dos */}
      <path d="M34 44L46 37C48 28 56 23 64 25C72 27 77 33 79 40" />
      <path d="M34 44L47 46C46 59 54 74 72 82C90 88 112 88 130 82" />
      <circle cx="56" cy="35" r="2.4" fill="currentColor" stroke="none" />
      {/* gorge */}
      <path d="M48 48c5 6 11 8 18 5" />
      {/* aile repliée, pointe qui dépasse la queue */}
      <path d="M79 40C102 50 128 68 166 94C142 90 120 86 100 80C88 75 80 64 78 54" />
      <path d="M104 74c16 5 30 11 44 17" />
      {/* queue en deux longs filets */}
      <path d="M126 84C150 94 174 100 198 102" />
      <path d="M124 86C146 102 164 116 180 132" />
      <path d="M128 85l6 4" />
      {/* pattes repliées */}
      <path d="M80 85l-2 7M90 87l-1 6" />
    </Drawing>
  )
}
