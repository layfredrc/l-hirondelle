import type { ComponentProps } from 'react'
import { DropdownMenu as Menu } from 'radix-ui'
import { cn } from './utils'

export const DropdownMenu = Menu.Root
export const DropdownMenuTrigger = Menu.Trigger
export const DropdownMenuContent = ({ className, sideOffset = 4, ...p }: ComponentProps<typeof Menu.Content>) => (
  <Menu.Portal>
    <Menu.Content sideOffset={sideOffset} className={cn('z-50 min-w-44 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95', className)} {...p} />
  </Menu.Portal>
)
export const DropdownMenuItem = ({ className, variant = 'default', ...p }: ComponentProps<typeof Menu.Item> & { variant?: 'default' | 'destructive' }) => (
  <Menu.Item
    data-variant={variant}
    className={cn("flex min-h-10 cursor-pointer items-center gap-2 rounded-sm px-2 text-sm outline-none select-none focus:bg-accent data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 md:min-h-9 [&_svg]:size-4 [&_svg]:shrink-0", className)}
    {...p}
  />
)
export const DropdownMenuSeparator = ({ className, ...p }: ComponentProps<typeof Menu.Separator>) => <Menu.Separator className={cn('-mx-1 my-1 h-px bg-border', className)} {...p} />
