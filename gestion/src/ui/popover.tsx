import type { ComponentProps } from 'react'
import { Popover as P } from 'radix-ui'
import { cn } from './utils'

export const Popover = P.Root
export const PopoverTrigger = P.Trigger
export const PopoverContent = ({ className, align = 'start', sideOffset = 4, ...p }: ComponentProps<typeof P.Content>) => (
  <P.Portal>
    <P.Content align={align} sideOffset={sideOffset} className={cn('z-50 rounded-md border bg-popover p-3 text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95', className)} {...p} />
  </P.Portal>
)
