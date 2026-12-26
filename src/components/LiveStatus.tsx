import { invitation } from '../data/content'
import { openStatus } from '../lib/closures'
import { useClosures } from '../lib/useClosures'

/** Ouvert ou fermé en ce moment, fermetures exceptionnelles comprises. */
export default function LiveStatus() {
  return openStatus(useClosures(), invitation.hours)
}
