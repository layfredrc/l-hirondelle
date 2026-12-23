import { locale } from '../lib/locale'
import * as fr from './content.fr'
import * as zh from './content.zh'

export type * from './content.fr'

// le type du français sert de contrat : un bloc oublié ou mal formé dans content.zh.ts ne compile pas
const content: Omit<typeof fr, 'DIRECTIONS_HREF'> = locale === 'zh' ? zh : fr

export const { hero, contact, heroBand, house, about, day, roomPhoto, reviewsVisual, nav, primaryAction, dishes } = content
export const { secretMenu, fullMenu, invitation, reviews, aboutKitchen, offers, ui } = content
