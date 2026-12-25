import { ClockAlertIcon, ClockIcon } from 'lucide-react'
import { staffHome } from '../../src/data/content'
import { Badge } from './ui/badge'

/** Temps restant avant l'heure prévue ; rien au-delà d'une heure. */
export function Due({ time, now }: { time: number; now: number }) {
  const left = time - now
  if (left > 60) return null
  if (left < 0) return <Badge variant="danger"><ClockAlertIcon />{staffHome.late(-left)}</Badge>
  return <Badge variant={left <= 10 ? 'warning' : 'secondary'}><ClockIcon />{staffHome.inMinutes(left)}</Badge>
}
