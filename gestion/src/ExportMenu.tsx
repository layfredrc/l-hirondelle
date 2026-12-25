import { useState } from 'react'
import { DownloadIcon } from 'lucide-react'
import { toast } from 'sonner'
import { staff, staffClients } from '../../src/data/content'
import { parisNow } from '../../src/lib/booking'
import { toCsv, toExcel } from '../../src/lib/customerFile'
import { readablePhone } from '../../src/lib/customers'
import { loadDirectory } from '../../src/lib/historyStore'
import { Button } from './ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu'

async function download(kind: 'xlsx' | 'csv') {
  const rows = [
    staffClients.columns,
    ...(await loadDirectory()).map((c) => [c.name, readablePhone(c.phone), c.email, c.note, c.orders, c.bookings, c.noshow, c.spent / 100, c.last?.split('-').reverse().join('/') ?? '']),
  ]
  const blob = kind === 'csv' ? new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }) : await toExcel(rows)
  const url = URL.createObjectURL(blob)
  Object.assign(document.createElement('a'), { href: url, download: `${staffClients.file}-${parisNow().date}.${kind}` }).click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

/** Tout le répertoire, quelle que soit la recherche en cours. */
export function ExportMenu() {
  const [busy, setBusy] = useState(false)
  const run = (kind: 'xlsx' | 'csv') => {
    setBusy(true)
    download(kind).catch(() => toast.error(staff.offline)).finally(() => setBusy(false))
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="outline" disabled={busy}><DownloadIcon />{staffClients.exporting}</Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => run('xlsx')}>{staffClients.excel}</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => run('csv')}>{staffClients.csv}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
