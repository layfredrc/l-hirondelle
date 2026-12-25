export const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`
export const covers = (n: number) => plural(n, 'couvert')
export const tables = (n: number) => plural(n, 'table')
