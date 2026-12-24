import { toast } from 'sonner'
import { staff } from '../../src/data/content'

/** Lance une action de la maison ; un échec s'affiche au lieu de passer inaperçu. Vrai si elle est enregistrée. */
export async function attempt(action: () => Promise<void>) {
  try {
    await action()
    return true
  } catch {
    toast.error(staff.failed)
    return false
  }
}
