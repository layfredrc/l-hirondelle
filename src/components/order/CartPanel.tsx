import type { ReactNode } from 'react'
import { order } from '../../data/content'
import { takeaway } from '../../data/takeaway'
import { cartCount, cartTotal, euros, findItem, type Line, unitPrice } from '../../lib/order'
import { useDialog } from '../../lib/useDialog'
import { CloseButton, link, solid, Stepper } from './parts'

/** Panier latéral : quantités, modification d'une ligne, total, puis commande. `problem` : ce qui empêche de commander, dit tout de suite. */
export function CartPanel({ lines, soldOut, pickup, problem, onQty, onEdit, onCheckout, onClose }: { lines: Line[]; soldOut: string[]; pickup: ReactNode; problem: string; onQty: (index: number, qty: number) => void; onEdit: (index: number) => void; onCheckout: () => void; onClose: () => void }) {
  const { ref, onBackdrop } = useDialog(true, onClose)
  return (
    <dialog ref={ref} data-lenis-prevent aria-labelledby="panier-titre" onClose={onClose} onClick={onBackdrop} className="m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-paper text-ink transition-[translate] duration-300 ease-out backdrop:bg-ink/60 open:flex starting:open:translate-x-full motion-reduce:transition-none">
      <div className="flex min-h-0 w-full flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between bg-cobalt pr-2 pl-6 text-paper">
          <h2 id="panier-titre" className="text-2xl uppercase">{order.cart} ({cartCount(lines)})</h2>
          <CloseButton onClick={onClose} />
        </div>
        <ul className="min-h-0 grow overflow-y-auto overscroll-contain px-6">
          {lines.length === 0 && <li className="py-10 text-center">{order.empty}</li>}
          {lines.map((l, i) => {
            const item = findItem(takeaway, l.item)
            if (!item) return null
            const out = soldOut.includes(l.item)
            return (
              <li key={`${l.item}-${l.choices.join()}-${l.note}`} className="border-b border-ink/20 py-5">
                <div className="flex items-start justify-between gap-4">
                  <p className={`uppercase ${out ? 'line-through' : ''}`}>
                    {item.name} {item.cn && <span lang="zh-Hans" className="font-cn text-xl leading-none whitespace-nowrap text-cobalt">{item.cn}</span>}
                  </p>
                  <p className="whitespace-nowrap tabular-nums">{euros(unitPrice(item, l.choices) * l.qty)}</p>
                </div>
                {item.courses.length > 0 && <ul className="mt-2 text-sm text-ink-soft">{item.courses.map((c, k) => <li key={c.label}>{c.choices[l.choices[k]].label}</li>)}</ul>}
                {l.note && <p className="mt-2 text-sm break-words text-ink-soft">« {l.note} »</p>}
                {out && <p className="mt-2 font-bold">{order.soldOut}</p>}
                <div className="mt-3 flex items-center gap-4">
                  {!out && <Stepper name={item.name} qty={l.qty} min={1} onChange={(n) => onQty(i, n)} />}
                  {!out && <button type="button" onClick={() => onEdit(i)} aria-label={`${order.edit} : ${item.name}`} className={link}>{order.edit}</button>}
                  <button type="button" onClick={() => onQty(i, 0)} aria-label={`${order.remove} : ${item.name}`} className={link}>{order.remove}</button>
                </div>
              </li>
            )
          })}
        </ul>
        {lines.length > 0 && (
          <div className="shrink-0 border-t border-ink p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            {pickup}
            <p className="mt-2 flex justify-between text-xl"><span>{order.total}</span><span className="tabular-nums">{euros(cartTotal(takeaway, lines))}</span></p>
            <p className="mt-1 text-sm">{order.payOnSite}</p>
            <p role="status" className="mt-3 font-bold empty:hidden">{problem}</p>
            <button type="button" disabled={!!problem} onClick={onCheckout} className={`${solid} mt-4 w-full`}>{order.checkout}<span aria-hidden="true">→</span></button>
          </div>
        )}
      </div>
    </dialog>
  )
}
