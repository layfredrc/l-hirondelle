import { createContext, useContext, useEffect, useRef, type ComponentProps } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { DayPicker, type DayButton as DayButtonType } from 'react-day-picker'
import { fr } from 'react-day-picker/locale'
import { buttonVariants } from './button'
import { cn } from './utils'

/** Couverts attendus par jour, affichés sous le numéro. */
const Counts = createContext<(day: Date) => number>(() => 0)

function DayButton({ day, modifiers, className, children, ...props }: ComponentProps<typeof DayButtonType>) {
  const ref = useRef<HTMLButtonElement>(null)
  const count = useContext(Counts)(day.date)
  useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])
  return (
    <button
      ref={ref}
      {...props}
      aria-label={`${props['aria-label'] ?? ''}${count ? `, ${count} couverts` : ''}`}
      className={cn(
        'flex h-11 w-full min-w-10 cursor-pointer flex-col items-center justify-center gap-1 rounded-md text-sm leading-none tabular-nums outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent',
        modifiers.today && 'bg-accent font-semibold',
        modifiers.selected && 'bg-primary text-primary-foreground hover:bg-primary/90',
        className,
      )}
    >
      {children}
      {count > 0 && <span aria-hidden="true" className="text-[11px] opacity-75">{count}</span>}
    </button>
  )
}

export function Calendar({ className, count = () => 0, ...props }: ComponentProps<typeof DayPicker> & { count?: (day: Date) => number }) {
  const nav = cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'aria-disabled:opacity-40')
  return (
    <Counts.Provider value={count}>
      <DayPicker
        locale={fr}
        className={cn('w-fit', className)}
        classNames={{
          months: 'relative',
          month: 'grid gap-2',
          nav: 'absolute inset-x-0 top-0 flex justify-between',
          button_previous: nav,
          button_next: nav,
          month_caption: 'flex h-10 items-center justify-center text-sm font-medium capitalize',
          month_grid: 'w-full border-collapse',
          weekday: 'h-8 text-xs font-normal text-muted-foreground',
          day: 'p-0.5 text-center',
        }}
        components={{
          DayButton,
          Chevron: ({ orientation }) => (orientation === 'left' ? <ChevronLeftIcon className="size-4" /> : <ChevronRightIcon className="size-4" />),
        }}
        {...props}
      />
    </Counts.Provider>
  )
}
