import { CopyIcon, PrinterIcon } from 'lucide-react'
import { toast } from 'sonner'
import { staffPrint } from '../../src/data/content'
import { isWindows, kioskCommand, printSlip, setAutoPrint, useAutoPrint } from './autoPrint'
import { attempt } from './attempt'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog'
import { Label } from './ui/input'
import { Switch } from './ui/switch'

/** Impression automatique du bon sur cet appareil, et la ligne à coller dans Windows pour qu'aucune fenêtre ne s'ouvre. */
export function AutoPrintDialog() {
  const on = useAutoPrint()
  const copy = async () => {
    if (await attempt(() => navigator.clipboard.writeText(kioskCommand()))) toast.success(staffPrint.copied)
  }
  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="outline" className={`max-sm:size-10 max-sm:px-0 ${on ? 'text-green-700' : ''}`}><PrinterIcon /><span className="max-sm:sr-only">{on ? staffPrint.on : staffPrint.off}</span></Button></DialogTrigger>
      <DialogContent className="max-h-[85svh] grid-cols-[minmax(0,1fr)] overflow-y-auto">
        <div className="grid gap-2">
          <DialogTitle>{staffPrint.title}</DialogTitle>
          <DialogDescription>{staffPrint.text}</DialogDescription>
        </div>
        <section className="grid gap-3 rounded-lg border p-4">
          <h3 className="font-semibold">{staffPrint.setupTitle}</h3>
          {isWindows ? (
            <>
              <ol className="grid list-decimal gap-1.5 pl-5 text-sm">{staffPrint.steps.map((s) => <li key={s}>{s}</li>)}</ol>
              <code className="rounded bg-muted p-2 text-xs break-all">{kioskCommand()}</code>
              <Button variant="outline" className="justify-self-start" onClick={() => void copy()}><CopyIcon />{staffPrint.copy}</Button>
              <p className="text-sm text-muted-foreground">{staffPrint.shortcut}</p>
            </>
          ) : <p className="text-sm text-muted-foreground">{staffPrint.elsewhere}</p>}
        </section>
        <div className="flex min-h-11 items-center justify-between gap-4">
          <Label htmlFor="auto-print" className="leading-snug">{staffPrint.switch}</Label>
          <Switch id="auto-print" checked={on} onCheckedChange={setAutoPrint} />
        </div>
        {on && <Button variant="outline" onClick={() => printSlip({})}><PrinterIcon />{staffPrint.test}</Button>}
      </DialogContent>
    </Dialog>
  )
}
