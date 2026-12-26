import { receipt } from '../../src/data/content'

export type Kind = keyof typeof receipt.kinds
export const KINDS = (Object.keys(receipt.kinds) as Kind[]).map((value) => ({ value, text: receipt.kinds[value] }))
