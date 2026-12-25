import { staff } from '../../src/data/content'
import type { Reservation, Status } from '../../src/lib/booking'
import { setStatus } from '../../src/lib/bookingStore'
import { act } from './attempt'

/** Chaque changement se défait depuis le message : on clique vite pendant un service. */
export const changeStatus = (r: Reservation, status: Status) =>
  void act(() => setStatus(r, status), status === 'confirmed' ? null : `${r.name} : ${staff.status[status].toLowerCase()}`, () => setStatus(r, r.status))

/** Client de passage : ni nom, ni téléphone, il n'a donc pas appelé. */
export const sourceOf = (r: Reservation) => (r.name === staff.walkIn && !r.phone ? null : staff.source[r.source])
