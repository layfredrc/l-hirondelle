import { useState } from 'react'
import { UserPlusIcon } from 'lucide-react'
import { staff } from '../../src/data/content'
import { type Reservation, STEP } from '../../src/lib/booking'
import { seat, setStatus } from '../../src/lib/bookingStore'
import { fmt } from '../../src/lib/openStatus'
import { act } from './attempt'
import { Button } from './ui/button'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import { covers } from './words'

/** Clients de passage : on touche leur nombre, ils sont à table, et le site ne propose plus leurs places. */
export function WalkIn({ date, now }: { date: string; now: number }) {
  const [open, setOpen] = useState(false)
  const time = Math.floor(now / STEP) * STEP // au quart d'heure, comme les places comptées par le site
  const add = (party: number) => {
    setOpen(false)
    const r: Reservation = { id: crypto.randomUUID(), date, time, party, name: staff.walkIn, phone: '', email: '', note: '', status: 'seated', source: 'telephone' }
    void act(() => seat(r), staff.walkInDone(covers(party)), () => setStatus(r, 'cancelled'))
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm"><UserPlusIcon />{staff.walkIn}</Button>
      </PopoverTrigger>
      <PopoverContent align="end" aria-label={staff.walkInAdd} className="grid gap-3">
        <p className="text-sm text-muted-foreground">{staff.walkInHint(fmt(time))}</p>
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => <Button key={n} variant="outline" className="h-12 px-0 text-base" aria-label={covers(n)} onClick={() => add(n)}>{n}</Button>)}
        </div>
      </PopoverContent>
    </Popover>
  )
}
