import type { ComponentProps } from 'react'
import { Label as LabelPrimitive } from 'radix-ui'
import { cn } from './utils'

// text-base sur mobile : sous 16 px, iOS zoome sur le champ
export const inputClass =
  'h-10 w-full min-w-0 rounded-md border border-input bg-card px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50 md:text-sm'

export const Input = ({ className, ...p }: ComponentProps<'input'>) => <input data-slot="input" className={cn(inputClass, className)} {...p} />
export const Label = ({ className, ...p }: ComponentProps<typeof LabelPrimitive.Root>) => <LabelPrimitive.Root className={cn('text-sm leading-none font-medium select-none', className)} {...p} />
