import { type FormEvent, useState } from 'react'
import { PrinterIcon } from 'lucide-react'
import { receipt } from '../../src/data/content'
import type { PastOrder } from '../../src/lib/history'
import { Dishes, MealNote, PrintArea } from './Slips'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from './ui/dialog'
import { Input, Label } from './ui/input'
import { Segmented } from './ui/segmented'
import { KINDS, type Kind } from './receiptKinds'

/** Ticket d'une commande : détail des plats, note de repas, ou les deux. Imprimé par le navigateur, sur n'importe quelle imprimante de l'appareil. Sans commande : MealBuilder.tsx. */
export function ReceiptDialog({ order, onClose }: { order: PastOrder; onClose: () => void }) {
  const [kind, setKind] = useState<Kind>('dishes')
  const [name, setName] = useState(order.name)
  const [count, setCount] = useState('1')
  const slips = (
    <>
      {kind !== 'meal' && <Dishes title={receipt.dishesTitle} number={order.number} date={order.date} time={order.time} name={order.name} lines={order.lines} total={order.total} />}
      {kind !== 'dishes' && <MealNote date={order.date} place={receipt.takeaway} number={order.number} name={name} count={count} total={order.total} />}
    </>
  )
  const print = (e: FormEvent) => {
    e.preventDefault()
    window.print()
  }
  return (
    <Dialog open onOpenChange={(on) => { if (!on) onClose() }}>
      <DialogContent className="grid-cols-[minmax(0,1fr)]">
        <div className="grid gap-2">
          <DialogTitle>{receipt.action}</DialogTitle>
          <DialogDescription>{receipt.text}</DialogDescription>
        </div>
        <form onSubmit={print} className="grid gap-5">
          <div className="w-fit max-w-full"><Segmented label={receipt.kind} value={kind} onChange={setKind} options={KINDS} /></div>
          {kind !== 'dishes' && (
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 grid gap-2"><Label htmlFor="r-name">{receipt.name}</Label><Input id="r-name" autoComplete="off" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></div>
              <div className="grid content-start gap-2"><Label htmlFor="r-count">{receipt.meals}</Label><Input id="r-count" type="number" required min={1} max={99} value={count} onChange={(e) => setCount(e.target.value)} /></div>
            </div>
          )}
          <section aria-label={receipt.preview} className="grid justify-items-center gap-4 rounded-lg bg-muted p-4">{slips}</section>
          <DialogFooter className="sticky -bottom-6 -mx-6 -mb-6 border-t bg-card px-6 py-4"><Button type="submit"><PrinterIcon />{receipt.print}</Button></DialogFooter>
        </form>
        <PrintArea>{slips}</PrintArea>
      </DialogContent>
    </Dialog>
  )
}
