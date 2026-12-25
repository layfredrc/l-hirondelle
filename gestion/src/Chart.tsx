import { useState } from 'react'

export type Bar = { key: string; label: string; short: string; value: number }

/** Graduations rondes : trois ou quatre traits, jamais de demi-commande. */
function ticks(max: number) {
  const raw = Math.max(max, 1) / 3
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = Math.max(1, [1, 2, 5, 10].map((n) => n * power).find((n) => n >= raw) ?? raw)
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step)
}

/** Colonnes d'une seule mesure. Au doigt ou à la souris, la valeur du jour ; les mêmes chiffres sont dans le tableau dessous. */
export function Chart({ bars, format, every }: { bars: Bar[]; format: (n: number) => string; every: number }) {
  const [active, setActive] = useState<number | null>(null)
  const scale = ticks(Math.max(...bars.map((b) => b.value)))
  const top = Math.max(scale[scale.length - 1], 1)
  const shown = active === null ? null : bars[active]
  return (
    <div aria-hidden className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 text-xs text-muted-foreground tabular-nums">
      <div className="relative h-52">
        {scale.map((t) => <span key={t} className="absolute right-0 translate-y-1/2 whitespace-nowrap" style={{ bottom: `${(t / top) * 100}%` }}>{format(t)}</span>)}
        <span className="invisible whitespace-nowrap">{format(top)}</span>
      </div>
      <div className="relative h-52" onPointerLeave={() => setActive(null)}>
        {scale.map((t) => <span key={t} className="absolute inset-x-0 border-t" style={{ bottom: `${(t / top) * 100}%` }} />)}
        <div className="absolute inset-0 flex">
          {bars.map((b, i) => (
            <div key={b.key} className="relative flex h-full flex-1 items-end justify-center px-px" onPointerEnter={() => setActive(i)} onPointerDown={() => setActive(i)}>
              <span className={`w-full max-w-6 rounded-t-[4px] bg-primary transition-[height,opacity] duration-200 motion-reduce:transition-none ${active !== null && active !== i ? 'opacity-50' : ''}`} style={{ height: `${(b.value / top) * 100}%` }} />
            </div>
          ))}
        </div>
        {shown && active !== null && (
          <div className="pointer-events-none absolute top-0 z-10 rounded-md border bg-popover px-3 py-2 whitespace-nowrap shadow-sm" style={{ left: `${((active + 0.5) / bars.length) * 100}%`, transform: `translateX(-${(active / Math.max(1, bars.length - 1)) * 100}%)` }}>
            <p className="text-sm font-semibold text-foreground">{format(shown.value)}</p>
            <p className="first-letter:uppercase">{shown.label}</p>
          </div>
        )}
      </div>
      <span />
      <div className="mt-2 flex h-4">
        {bars.map((b, i) => <span key={b.key} className="relative flex-1">{(bars.length - 1 - i) % every === 0 && <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">{b.short}</span>}</span>)}
      </div>
    </div>
  )
}
