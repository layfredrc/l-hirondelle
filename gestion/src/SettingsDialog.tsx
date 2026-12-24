import { useState, type FormEvent } from 'react'
import { SettingsIcon } from 'lucide-react'
import { toast } from 'sonner'
import { staff } from '../../src/data/content'
import type { Settings } from '../../src/lib/booking'
import { saveSettings, useBooking } from '../../src/lib/bookingStore'
import { attempt } from './attempt'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from './ui/dialog'
import { Input, Label } from './ui/input'

// plages larges : elles évitent seulement les réglages qui videraient ou bloqueraient l'agenda
const LIMITS: Record<keyof Settings, [number, number]> = { seats: [1, 300], duration: [15, 300], lastArrival: [0, 120], maxParty: [1, 30], notice: [0, 1440] }
const KEYS = Object.keys(LIMITS) as (keyof Settings)[]

export function SettingsDialog() {
  const { settings } = useBooking()
  const [open, setOpen] = useState(false)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    if (!(await attempt(() => saveSettings(Object.fromEntries(KEYS.map((k) => [k, Number(data.get(k))])) as Settings)))) return
    setOpen(false)
    toast.success(staff.saved)
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" aria-label={staff.settings} className="max-sm:size-10 max-sm:px-0">
          <SettingsIcon />
          <span className="max-sm:hidden">{staff.settings}</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <div className="grid gap-2">
          <DialogTitle>{staff.settings}</DialogTitle>
          <DialogDescription>{staff.settingsText}</DialogDescription>
        </div>
        <form onSubmit={submit} className="grid gap-4">
          {KEYS.map((k) => (
            <div key={k} className="grid grid-cols-[1fr_6rem] items-center gap-4">
              <Label htmlFor={`s-${k}`} className="leading-snug">{staff.settingsLabels[k]}</Label>
              <Input id={`s-${k}`} name={k} type="number" required min={LIMITS[k][0]} max={LIMITS[k][1]} defaultValue={settings[k]} />
            </div>
          ))}
          <DialogFooter className="mt-2">
            <Button type="submit">{staff.save}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
