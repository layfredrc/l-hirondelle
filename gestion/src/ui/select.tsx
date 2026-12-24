import type { ComponentProps } from 'react'
import { CheckIcon, ChevronDownIcon } from 'lucide-react'
import { Select as S } from 'radix-ui'
import { inputClass } from './input'
import { cn } from './utils'

export const Select = S.Root
export const SelectValue = S.Value
export const SelectTrigger = ({ className, children, ...p }: ComponentProps<typeof S.Trigger>) => (
  <S.Trigger className={cn(inputClass, 'flex cursor-pointer items-center justify-between gap-2 data-[placeholder]:text-muted-foreground', className)} {...p}>
    {children}
    <S.Icon asChild>
      <ChevronDownIcon className="size-4 opacity-50" />
    </S.Icon>
  </S.Trigger>
)
export const SelectContent = ({ className, children, ...p }: ComponentProps<typeof S.Content>) => (
  <S.Portal>
    <S.Content position="popper" sideOffset={4} className={cn('z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md', className)} {...p}>
      <S.Viewport className="max-h-72 p-1">{children}</S.Viewport>
    </S.Content>
  </S.Portal>
)
export const SelectItem = ({ className, children, ...p }: ComponentProps<typeof S.Item>) => (
  <S.Item className={cn('relative flex min-h-10 cursor-pointer items-center rounded-sm pr-8 pl-2 text-sm outline-none select-none focus:bg-accent md:min-h-9', className)} {...p}>
    <S.ItemText>{children}</S.ItemText>
    <S.ItemIndicator className="absolute right-2">
      <CheckIcon className="size-4" />
    </S.ItemIndicator>
  </S.Item>
)
