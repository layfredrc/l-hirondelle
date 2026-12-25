import { type DragEvent, useState } from 'react'
import { FileSpreadsheetIcon, UploadIcon } from 'lucide-react'
import { toast } from 'sonner'
import { clientImport as t, staff } from '../../src/data/content'
import { type Columns, type Field, FIELDS, FileError, openFile, type Sheet, toContacts } from '../../src/lib/customerFile'
import { readablePhone } from '../../src/lib/customers'
import { importCustomers, loadDirectory, removeCustomers } from '../../src/lib/historyStore'
import { attempt } from './attempt'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from './ui/dialog'
import { Label } from './ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'

/** Le fichier est lu dans le navigateur ; seules les colonnes choisies partent au serveur. */
type Step =
  | { at: 'file'; problem?: string; busy?: boolean }
  | { at: 'check'; name: string; sheet: Sheet; columns: Columns; known: Set<string>; done: number | null }
  | { at: 'done'; fresh: string[]; updated: number }

export function ImportDialog() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<Step>({ at: 'file' })
  const saving = step.at === 'check' && step.done !== null
  const toggle = (on: boolean) => {
    if (saving) return // un import en cours va au bout
    setOpen(on)
    if (on) setStep({ at: 'file' })
  }
  async function choose(file: File | undefined) {
    if (!file) return
    setStep({ at: 'file', busy: true })
    try {
      const sheet = await openFile(file)
      const known = new Set((await loadDirectory()).map((c) => c.key))
      setStep({ at: 'check', name: file.name, sheet, columns: sheet.columns, known, done: null })
    } catch (e) {
      setStep({ at: 'file', problem: e instanceof FileError ? t.errors[e.problem] : staff.offline })
    }
  }
  return (
    <Dialog open={open} onOpenChange={toggle}>
      <DialogTrigger asChild><Button variant="outline"><UploadIcon />{t.open}</Button></DialogTrigger>
      <DialogContent className="grid-cols-[minmax(0,1fr)] sm:max-w-2xl">
        <div className="grid gap-2">
          <DialogTitle>{step.at === 'done' ? t.done : t.title}</DialogTitle>
          <DialogDescription className={step.at === 'file' ? '' : 'sr-only'}>{t.text}</DialogDescription>
        </div>
        {step.at === 'file' && <Choose problem={step.problem} busy={!!step.busy} onFile={(f) => void choose(f)} />}
        {step.at === 'check' && <Check step={step} onStep={setStep} />}
        {step.at === 'done' && (
          <>
            <Counts fresh={step.fresh.length} updated={step.updated} skipped={0} />
            <DialogFooter>
              {step.fresh.length > 0 && <Button variant="outline" onClick={() => void attempt(() => removeCustomers(step.fresh)).then((ok) => { if (ok) { toast(t.undone); setOpen(false) } })}>{t.undo(step.fresh.length)}</Button>}
              <Button onClick={() => setOpen(false)}>{t.close}</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

function Choose({ problem, busy, onFile }: { problem?: string; busy: boolean; onFile: (file: File | undefined) => void }) {
  const [over, setOver] = useState(false)
  const drag = (on: boolean) => (e: DragEvent) => {
    e.preventDefault()
    setOver(on)
  }
  return (
    <>
      {problem && <p role="alert" className="text-sm font-medium text-destructive">{problem}</p>}
      <label
        onDragOver={drag(true)}
        onDragLeave={drag(false)}
        onDrop={(e) => { drag(false)(e); if (!busy) onFile(e.dataTransfer.files[0]) }}
        className={`grid min-h-44 cursor-pointer place-content-center justify-items-center gap-2 rounded-lg border border-dashed p-6 text-center text-sm transition-colors focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 hover:bg-accent ${over ? 'border-primary bg-primary/5' : ''}`}
      >
        <FileSpreadsheetIcon className="size-7 text-muted-foreground" />
        {busy ? <span role="status">{t.reading}</span> : <><span className="font-medium text-primary">{t.choose}</span><span className="text-muted-foreground max-sm:hidden">{t.drop}</span></>}
        <input type="file" accept=".xlsx,.csv,.tsv,.txt" disabled={busy} className="sr-only" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = '' }} />
      </label>
    </>
  )
}

const Counts = ({ fresh, updated, skipped }: { fresh: number; updated: number; skipped: number }) => (
  <p role="status" className="flex flex-wrap gap-2">
    <Badge variant="success">{t.added(fresh)}</Badge>
    {updated > 0 && <Badge variant="info">{t.known(updated)}</Badge>}
    {skipped > 0 && <Badge variant="warning">{t.skipped(skipped)}</Badge>}
  </p>
)

function Check({ step, onStep }: { step: Extract<Step, { at: 'check' }>; onStep: (step: Step) => void }) {
  const { sheet, columns, known, done } = step
  const { contacts, skipped } = toContacts(sheet, columns)
  const list = [...contacts.values()]
  const fresh = [...contacts.keys()].filter((k) => !known.has(k))
  const lines = skipped.slice(0, 5).map(t.line).join(', ') + (skipped.length > 5 ? '…' : '')
  const save = async () => {
    onStep({ ...step, done: 0 })
    const ok = await attempt(() => importCustomers(list, (n) => onStep({ ...step, done: n })))
    // interrompu : ce qui est passé reste, et recommencer ne crée pas de doublon
    onStep(ok ? { at: 'done', fresh, updated: list.length - fresh.length } : { ...step, done: null })
  }
  return (
    <>
      <p className="flex flex-wrap items-center justify-between gap-2 text-sm"><span className="min-w-0 font-medium break-all">{step.name}</span><Button variant="ghost" size="sm" disabled={done !== null} onClick={() => onStep({ at: 'file' })}>{t.other}</Button></p>
      <fieldset disabled={done !== null} className="grid gap-3">
        <legend className="mb-1 font-semibold">{t.columns}</legend>
        <p className="text-sm text-muted-foreground">{t.columnsText}</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {FIELDS.map((f: Field) => (
            <div key={f} className="grid min-w-0 gap-1.5">
              <Label htmlFor={`c-${f}`}>{t.fields[f]}</Label>
              <Select value={String(columns[f])} onValueChange={(v) => onStep({ ...step, columns: { ...columns, [f]: Number(v) } })}>
                <SelectTrigger id={`c-${f}`} className="w-full min-w-0 text-left [&>span:first-child]:min-w-0 [&>span:first-child]:truncate"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="-1">{t.none}</SelectItem>
                  {sheet.headers.map((h, i) => <SelectItem key={i} value={String(i)}>{h}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </fieldset>
      <Counts fresh={fresh.length} updated={list.length - fresh.length} skipped={skipped.length} />
      {skipped.length > 0 && <p className="text-sm text-muted-foreground">{t.skippedText(lines)}</p>}
      {list.length > 0 && (
        <section aria-label={t.preview} className="rounded-lg border px-2">
          <Table>
            <TableHeader><TableRow className="hover:bg-transparent"><TableHead>{t.fields.name}</TableHead><TableHead>{t.fields.phone}</TableHead><TableHead>{t.fields.email}</TableHead><TableHead>{t.fields.note}</TableHead></TableRow></TableHeader>
            <TableBody>
              {list.slice(0, 5).map((c, i) => (
                <TableRow key={i}><TableCell className="max-w-40 truncate font-medium">{c.name}</TableCell><TableCell className="whitespace-nowrap tabular-nums">{readablePhone(c.phone)}</TableCell><TableCell className="max-w-44 truncate">{c.email}</TableCell><TableCell className="max-w-40 truncate text-muted-foreground">{c.note}</TableCell></TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      )}
      <DialogFooter className="sticky -bottom-6 -mx-6 -mb-6 items-center border-t bg-card px-6 py-4">
        {done !== null && <p role="status" className="text-sm text-muted-foreground tabular-nums">{t.progress(done, list.length)}</p>}
        <Button disabled={list.length === 0 || done !== null} onClick={() => void save()} className="max-sm:w-full"><UploadIcon />{t.submit(list.length)}</Button>
      </DialogFooter>
    </>
  )
}
