/** La langue de la page : celle que porte son HTML (`<html lang>`), index.html en français, zh/index.html en chinois. */
export type Locale = 'fr' | 'zh'

export const locale: Locale = document.documentElement.lang.startsWith('zh') ? 'zh' : 'fr'
