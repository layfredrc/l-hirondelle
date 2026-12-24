import type { DishPhoto } from '../lib/order'

/**
 * Photos d'illustration de la commande à emporter, par nom chinois du plat (Wikimedia Commons, licences libres).
 * Ce ne sont pas les plats de la maison : à remplacer par le shooting. Un plat sans photo garde son nom chinois au pinceau.
 */
export const dishPhotos: Record<string, DishPhoto> = {}
