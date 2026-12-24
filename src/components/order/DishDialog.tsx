import { useState, type FormEvent } from 'react'
import { order, type SpiceLevel } from '../../data/content'
import { euros, type Line, NOTE_MAX, type OrderItem, unitPrice } from '../../lib/order'
import { useDialog } from '../../lib/useDialog'
import { fieldClass, Field } from '../booking/fields'
import { RiceBowl } from '../Doodles'
import { SpiceGauge } from '../SpiceGauge'
import { CloseButton, Credit, solid, Stepper } from './parts'

/** Fiche d'un plat : le nom chinois en grand sur l'aplat bleu, les choix d'un menu, une précision, la quantité. `line` : ligne du panier à modifier. */
export function DishDialog({ item, line, onSave, onClose }: { item: OrderItem; line?: Line; onSave: (line: Line) => void; onClose: () => void }) {
  const { ref, onBackdrop } = useDialog(true, onClose)
  const [choices, setChoices] = useState<(number | undefined)[]>(() => item.courses.map((_, i) => line?.choices[i]))
  const [note, setNote] = useState(line?.note ?? '')
  const [qty, setQty] = useState(line?.qty ?? 1)
  const chars = item.cn ? [...item.cn].length : 0
  const unit = unitPrice(item, choices.map((c) => c ?? -1))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSave({ item: item.id, choices: choices.filter((c) => c !== undefined), note: note.trim(), qty })
  }
  return (
    <dialog ref={ref} data-lenis-prevent aria-labelledby="plat-titre" onClose={onClose} onClick={onBackdrop} className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-hidden bg-paper text-ink backdrop:bg-ink/60 open:flex">
      <form onSubmit={submit} className="flex min-h-0 w-full flex-col">
        <div className="min-h-0 overflow-y-auto overscroll-contain">
          <div className="relative grid h-44 place-items-center overflow-hidden bg-cobalt text-paper md:h-60">
            {item.photo ? (
              <>
                <img src={item.photo.src} alt="" className="absolute inset-0 size-full object-cover" />
                <p className="absolute bottom-0 left-0 bg-paper px-2 py-0.5 text-xs text-ink-soft">{order.illustrationLong} · <Credit photo={item.photo} /></p>
              </>
            ) : item.cn ? (
              <span lang="zh-Hans" className="font-cn leading-none whitespace-nowrap" style={{ fontSize: `min(calc(76vw / ${chars}), calc(30rem / ${chars}), 7rem)` }}>{item.cn}</span>
            ) : (
              <RiceBowl className="w-36" />
            )}
            <CloseButton onClick={onClose} className={`absolute top-2 right-2 ${item.photo ? 'bg-paper text-ink' : ''}`} />
          </div>
          <div className="p-6">
            <h2 id="plat-titre" className="text-2xl leading-tight uppercase">{item.name}{item.photo && item.cn && <span lang="zh-Hans" className="ml-3 font-cn text-3xl leading-none whitespace-nowrap text-cobalt">{item.cn}</span>}</h2>
            <p className="mt-2 tabular-nums">{euros(item.price)}</p>
            {item.note && <p className="mt-3 leading-normal">{item.note}</p>}
            {!!item.spice && <div className="mt-3"><SpiceGauge level={item.spice as SpiceLevel} className="h-6" /></div>}
            {item.courses.map((course, i) => (
              <fieldset key={course.label} className="mt-6 border-t border-ink/20 pt-4">
                <legend className="float-left mb-1 w-full font-bold">{course.label}</legend>
                {course.choices.map((c, j) => (
                  <label key={c.label} className="clear-both flex min-h-11 cursor-pointer items-center gap-3 py-1 hover:text-cobalt">
                    <input type="radio" name={`etape-${i}`} required checked={choices[i] === j} onChange={() => setChoices(choices.map((x, k) => (k === i ? j : x)))} className="size-5 shrink-0 accent-cobalt" />
                    <span className="grow">{c.label}</span>
                    {c.extra > 0 && <span className="whitespace-nowrap tabular-nums">+ {euros(c.extra)}</span>}
                  </label>
                ))}
              </fieldset>
            ))}
            <Field label={order.dishNote} className="mt-6">
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={NOTE_MAX} className={`${fieldClass} h-auto resize-y py-3`} />
            </Field>
            <p className="mt-1 text-right text-sm tabular-nums text-ink-soft" aria-hidden="true">{note.length}/{NOTE_MAX}</p>
          </div>
        </div>
        <div className="flex gap-3 border-t border-ink/20 p-4">
          <Stepper name={item.name} qty={qty} min={1} onChange={setQty} />
          <button type="submit" className={`${solid} grow !px-3`}>
            {line ? order.update : order.addToCart}
            <span className="tabular-nums">{euros(unit * qty)}</span>
          </button>
        </div>
      </form>
    </dialog>
  )
}
