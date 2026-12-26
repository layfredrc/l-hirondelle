import { useQuery } from '@tanstack/react-query'
import { receipt } from '../../src/data/content'
import { readablePhone } from '../../src/lib/customers'
import { loadCustomers } from '../../src/lib/historyStore'
import { useSettled } from './paging'
import { Combobox } from './ui/combobox'

/** Un nom, tapé à la main ou pris dans le répertoire. Sans frappe, les clients récents ; répertoire injoignable, le champ reste libre. */
export function ClientPicker({ id, value, onChange, open, onOpen }: { id: string; value: string; onChange: (name: string) => void; open: boolean; onOpen: (open: boolean) => void }) {
  const q = useSettled(value).trim()
  const query = { page: 0, q, sort: 'recent' as const }
  const { data } = useQuery({ queryKey: ['historique', 'clients', query], queryFn: () => loadCustomers(query), enabled: open })
  // tant que la frappe n'est pas cherchée, pas de liste : elle répondrait à l'ancienne
  const rows = q === value.trim() ? (data?.rows.filter((c) => c.name).slice(0, 5) ?? []) : []
  const options = rows.map((c) => ({ key: c.key, text: c.name, detail: readablePhone(c.phone) || c.email }))
  return <Combobox id={id} label={receipt.known} placeholder={receipt.pick} value={value} onChange={onChange} options={options} onPick={(o) => onChange(o.text)} open={open} onOpen={onOpen} />
}
