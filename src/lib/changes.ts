import { type BookingState, closureKey, type Reservation, type ServiceId, type Settings, type Status } from './booking'
import type { OrderSettings, OrderState, OrderStatus } from './order'

/** Effet de chaque action de la maison sur l'état : la démo l'enregistre, le back-office l'affiche sans attendre le serveur. */
export const bookingChange = {
  status: (id: string, status: Status) => (s: BookingState): BookingState => ({ ...s, reservations: s.reservations.map((r) => (r.id === id ? { ...r, status } : r)) }),
  added: (r: Reservation) => (s: BookingState): BookingState => ({ ...s, reservations: [...s.reservations.filter((x) => x.id !== r.id), r] }),
  moved: (id: string, time: number) => (s: BookingState): BookingState => ({ ...s, reservations: s.reservations.map((r) => (r.id === id ? { ...r, time } : r)) }),
  closed: (date: string, service: ServiceId, closed: boolean) => (s: BookingState): BookingState => {
    const key = closureKey(date, service)
    return { ...s, closures: [...s.closures.filter((c) => c !== key), ...(closed ? [key] : [])] }
  },
  settings: (settings: Settings) => (s: BookingState): BookingState => ({ ...s, settings }),
}
export const orderChange = {
  status: (id: string, status: OrderStatus) => (s: OrderState): OrderState => ({ ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)) }),
  paused: (paused: boolean) => (s: OrderState): OrderState => ({ ...s, paused }),
  soldOut: (item: string, soldOut: boolean) => (s: OrderState): OrderState => ({ ...s, soldOut: [...s.soldOut.filter((i) => i !== item), ...(soldOut ? [item] : [])] }),
  settings: (settings: OrderSettings) => (s: OrderState): OrderState => ({ ...s, settings }),
}
