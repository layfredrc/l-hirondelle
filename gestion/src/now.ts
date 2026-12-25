import { useEffect, useState } from 'react'
import { parisNow } from '../../src/lib/booking'

/** L'heure de Bordeaux, relue toutes les 15 s : l'écran reste allumé derrière le comptoir, et passe minuit. */
export function useNow() {
  const [now, setNow] = useState(() => parisNow())
  useEffect(() => {
    const id = setInterval(() => setNow((old) => {
      const next = parisNow()
      return next.min === old.min && next.date === old.date ? old : next
    }), 15_000)
    return () => clearInterval(id)
  }, [])
  return now
}
