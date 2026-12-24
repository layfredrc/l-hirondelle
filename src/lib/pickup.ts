import { invitation } from '../data/content'
import { longDate } from './booking'
import { fmt } from './openStatus'

export type Pickup = { date: string; time: number }
export const pickupLabel = (p: Pickup, today: string) => `${p.date === today ? invitation.todayLabel : longDate(p.date)}, ${fmt(p.time)}`
