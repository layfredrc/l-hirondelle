import { DoorClosedIcon } from 'lucide-react'
import { staff } from '../../src/data/content'
import { type ServiceId, serviceOf } from '../../src/lib/booking'
import { useBooking } from '../../src/lib/bookingStore'
import { fmt } from '../../src/lib/openStatus'
import { useBoard } from '../../src/lib/orderStore'
import { Phone } from './Phone'
import { Card, CardContent } from './ui/card'
import { covers } from './words'

/** Service ou journée fermés : ce que le site affiche, et les clients déjà inscrits qu'il faut appeler. `whole` : tous les services du jour. */
export function ClosedNotice({ date, closed, whole }: { date: string; closed: ServiceId[]; whole: boolean }) {
  const { reservations } = useBooking()
  const { orders } = useBoard()
  if (closed.length === 0) return null
  const concerned = (x: { date: string; time: number }) => x.date === date && closed.includes(serviceOf(x.time))
  const toWarn = [
    ...reservations.filter((r) => concerned(r) && r.status === 'confirmed').map((r) => ({ id: r.id, time: r.time, name: r.name, phone: r.phone, what: covers(r.party) })),
    ...orders.filter((o) => concerned(o) && ['new', 'preparing', 'ready'].includes(o.status)).map((o) => ({ id: o.id, time: o.time, name: o.name, phone: o.phone, what: staff.orderNumber(o.number) })),
  ].sort((a, b) => a.time - b.time)
  return (
    <Card aria-labelledby="closed-title" className="border-red-200 bg-red-50 text-red-950">
      <CardContent className="grid gap-3">
        <div>
          <h2 id="closed-title" className="flex items-center gap-2 font-semibold"><DoorClosedIcon className="size-5 shrink-0" />{staff.closedTitle[whole ? 'all' : closed[0]]}</h2>
          <p className="mt-1 text-sm">{staff.closedText}</p>
        </div>
        {toWarn.length > 0 && (
          <div className="border-t border-red-200 pt-3">
            <p className="text-sm font-medium">{staff.toWarn}</p>
            <ul className="mt-1">
              {toWarn.map((w) => (
                <li key={w.id} className="flex min-h-10 flex-wrap items-center gap-x-4 py-1.5 text-sm">
                  <span className="font-semibold tabular-nums">{fmt(w.time)}</span>
                  <span className="grow">{w.name}, {w.what}</span>
                  {w.phone && <Phone phone={w.phone} className="font-medium" />}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
