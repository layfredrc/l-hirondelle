import type { ComponentProps, ReactNode } from 'react'
import { cn } from './utils'

/** Un choix qu'on touche du doigt : un vrai bouton radio, sous une case. */
export const Choice = ({ children, className, ...p }: ComponentProps<'input'> & { children: ReactNode }) => (
  <label className="relative">
    <input type="radio" className="peer absolute inset-0 size-full cursor-pointer appearance-none rounded-md" {...p} />
    <span className={cn('pointer-events-none relative grid h-10 place-items-center rounded-md border bg-card text-sm font-medium tabular-nums peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary peer-hover:bg-accent peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50 peer-checked:peer-hover:bg-primary/10', className)}>{children}</span>
  </label>
)
