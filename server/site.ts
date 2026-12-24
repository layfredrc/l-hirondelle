import { handler, json } from './http.ts'

/**
 * Fonctions du site public (api/). Sans VITE_BOOKING=api (le site publié), elles n'existent pas.
 * Leur accès à la base ne peut ni lire un nom ou un téléphone, ni modifier une réservation ou une commande.
 */
export const siteHandler = (run: (request: Request) => Promise<Response>) => {
  const ready = handler('hirondelle_site', () => false, run)
  return async (request: Request) => (process.env.VITE_BOOKING === 'api' ? ready(request) : json({ error: 'off' }, 404))
}
