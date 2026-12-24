import type { ComponentProps } from 'react'
import { Progress as P } from 'radix-ui'
import { cn } from './utils'

export const Progress = ({ className, value, ...p }: ComponentProps<typeof P.Root>) => (
  <P.Root value={value} className={cn('relative h-2 w-full overflow-hidden rounded-full bg-primary/15', className)} {...p}>
    <P.Indicator className="h-full bg-primary transition-transform" style={{ transform: `translateX(-${100 - (value ?? 0)}%)` }} />
  </P.Root>
)
