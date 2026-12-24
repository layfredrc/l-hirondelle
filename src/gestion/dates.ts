/** Pont entre les dates du site (« AAAA-MM-JJ ») et celles du calendrier shadcn (Date locale, à midi). */
export const toDate = (s: string) => new Date(`${s}T12:00:00`)
export const fromDate = (d: Date) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
