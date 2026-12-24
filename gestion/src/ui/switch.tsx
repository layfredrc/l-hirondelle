import type { ComponentProps } from 'react'
import { Switch as S } from 'radix-ui'
import { cn } from './utils'

export const Switch = ({ className, ...p }: ComponentProps<typeof S.Root>) => (
  <S.Root className={cn('inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full border border-transparent shadow-xs transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=checked]:bg-green-700 data-[state=unchecked]:bg-neutral-400', className)} {...p}>
    <S.Thumb className="pointer-events-none block size-5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-[18px] data-[state=unchecked]:translate-x-px" />
  </S.Root>
)
