import type { ComponentProps } from 'react'
import { cn } from './utils'

export const Card = ({ className, ...p }: ComponentProps<'section'>) => <section data-slot="card" className={cn('flex flex-col gap-4 rounded-xl border bg-card py-5 text-card-foreground shadow-sm', className)} {...p} />
export const CardHeader = ({ className, ...p }: ComponentProps<'div'>) => <div data-slot="card-header" className={cn('px-4 md:px-6', className)} {...p} />
export const CardTitle = ({ className, ...p }: ComponentProps<'h2'>) => <h2 data-slot="card-title" className={cn('text-lg leading-none font-semibold', className)} {...p} />
export const CardContent = ({ className, ...p }: ComponentProps<'div'>) => <div data-slot="card-content" className={cn('px-4 md:px-6', className)} {...p} />
