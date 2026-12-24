import type { ComponentProps } from 'react'
import { cn } from './utils'

export const Table = ({ className, ...p }: ComponentProps<'table'>) => (
  <div data-slot="table-container" className="relative w-full overflow-x-auto">
    <table data-slot="table" className={cn('w-full caption-bottom text-sm', className)} {...p} />
  </div>
)
export const TableHeader = ({ className, ...p }: ComponentProps<'thead'>) => <thead className={cn('[&_tr]:border-b', className)} {...p} />
export const TableBody = ({ className, ...p }: ComponentProps<'tbody'>) => <tbody className={cn('[&_tr:last-child]:border-0', className)} {...p} />
export const TableRow = ({ className, ...p }: ComponentProps<'tr'>) => <tr className={cn('border-b transition-colors hover:bg-muted/50', className)} {...p} />
export const TableHead = ({ className, ...p }: ComponentProps<'th'>) => <th scope="col" className={cn('h-10 px-2 text-left align-middle font-medium whitespace-nowrap text-muted-foreground', className)} {...p} />
export const TableCell = ({ className, ...p }: ComponentProps<'td'>) => <td className={cn('p-2 align-middle', className)} {...p} />
