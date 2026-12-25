import { QueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { staff } from '../../src/data/content'

/** Chiffres et historique : gardés en mémoire, affichés tout de suite, relus derrière. */
export const queries = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } })

/** Lance une action de la maison ; un échec s'affiche au lieu de passer inaperçu. Vrai si elle est enregistrée. */
export async function attempt(action: () => Promise<void>) {
  try {
    await action()
    void queries.invalidateQueries()
    return true
  } catch {
    toast.error(staff.failed)
    return false
  }
}

/** Action déjà visible à l'écran : le message et son « Défaire » n'attendent pas le serveur ; il s'efface si elle est refusée. */
export async function act(action: () => Promise<void>, message: string | null, undo: () => Promise<void>) {
  const id = message ? toast(message, { action: { label: staff.undo, onClick: () => void attempt(undo) } }) : null
  if (!(await attempt(action)) && id !== null) toast.dismiss(id)
}
