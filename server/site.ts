import { handler } from './http.ts'

/**
 * Fonctions du site public (api/).
 * Leur accès à la base ne peut ni lire un nom ou un téléphone, ni modifier une réservation ou une commande.
 */
export const siteHandler = (run: (request: Request) => Promise<Response>) => handler('hirondelle_site', () => false, run)
