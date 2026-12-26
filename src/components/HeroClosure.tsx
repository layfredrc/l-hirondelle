import { invitation } from '../data/content'
import { parisNow } from '../lib/booking'
import { closureLines } from '../lib/closures'
import { useClosures } from '../lib/useClosures'

/** Bandeau bleu de l'accueil : les deux prochaines fermetures exceptionnelles (toutes sont dans le footer) ; rien s'il n'y en a pas. */
export default function HeroClosure() {
  const lines = closureLines(useClosures(), invitation.hours, parisNow()).slice(0, 2)
  if (lines.length === 0) return null
  return (
    <p className="max-w-[62ch] text-base leading-snug font-bold uppercase md:text-lg">
      {lines.length > 1 ? invitation.closuresLabel : invitation.closureLabel}
      {lines.map((line) => (
        <span key={line} className="block">{line}</span>
      ))}
    </p>
  )
}
