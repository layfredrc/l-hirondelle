import { invitation } from '../data/content'
import { parisNow } from '../lib/booking'
import { closureLines } from '../lib/closures'
import { useClosures } from '../lib/useClosures'

/** Fermetures exceptionnelles à venir, sous les horaires ; rien s'il n'y en a pas. */
export default function ClosureNotice() {
  const lines = closureLines(useClosures(), invitation.hours, parisNow())
  if (lines.length === 0) return null
  return (
    <div className="mt-8 leading-relaxed">
      <h3 className="text-sm uppercase tracking-[0.08em]">{invitation.closuresLabel}</h3>
      <ul className="mt-3">
        {lines.map((line) => (
          <li key={line} className="first-letter:uppercase">{line}</li>
        ))}
      </ul>
    </div>
  )
}
