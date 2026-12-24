import type { ReactNode } from 'react'
import { order } from '../../data/content'
import { type DishPhoto, MAX_QTY } from '../../lib/order'
import { RiceBowl } from '../Doodles'

const base = 'inline-flex cursor-pointer items-center justify-center transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt'
/** Action principale de la commande : aplat cobalt, angles droits. */
export const solid = `${base} h-12 gap-3 bg-cobalt px-6 uppercase tracking-[0.06em] text-paper hover:bg-night disabled:cursor-not-allowed disabled:bg-mist disabled:text-ink-soft`
export const square = `${base} size-11 shrink-0 bg-cobalt text-paper hover:bg-night`
export const link = 'inline-flex min-h-11 cursor-pointer items-center text-cobalt underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt'

const ICONS = { plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', close: 'M5 5l14 14M19 5L5 19', clock: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5h4', pin: 'M12 21c-4-5-6.5-8-6.5-11.5a6.5 6.5 0 0113 0C18.5 13 16 16 12 21zM12 7.5a2 2 0 100 4 2 2 0 000-4z' }
export const Icon = ({ name, className = 'size-5' }: { name: keyof typeof ICONS; className?: string }) => (
  <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
)

export function Stepper({ name, qty, min = 0, onChange }: { name: string; qty: number; min?: number; onChange: (qty: number) => void }) {
  const button = 'grid size-11 cursor-pointer place-items-center hover:bg-mist hover:text-cobalt focus-visible:outline-2 focus-visible:outline-cobalt disabled:cursor-default disabled:opacity-40'
  return (
    <div role="group" aria-label={name} className="inline-flex shrink-0 items-center border border-ink bg-paper text-ink">
      <button type="button" aria-label={`${order.less} : ${name}`} disabled={qty <= min} onClick={() => onChange(qty - 1)} className={button}><Icon name="minus" /></button>
      <span aria-live="polite" className="min-w-7 text-center tabular-nums">{qty}</span>
      <button type="button" aria-label={`${order.more} : ${name}`} disabled={qty >= MAX_QTY} onClick={() => onChange(qty + 1)} className={button}><Icon name="plus" /></button>
    </div>
  )
}

/** Photo d'illustration, marquée comme telle ; sans photo qui corresponde, le nom chinois au pinceau. */
export function DishMark({ cn, photo }: { cn?: string; photo?: DishPhoto }) {
  if (photo)
    return (
      <span className="relative block size-28 shrink-0 bg-mist">
        <img src={photo.src} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
        <span className="absolute bottom-0 left-0 bg-paper px-1 text-[10px] leading-4 text-ink-soft">{order.illustration}</span>
      </span>
    )
  if (!cn) return <span className="grid size-28 shrink-0 place-items-center bg-mist text-cobalt"><RiceBowl className="w-16" /></span>
  const chars = [...cn]
  return (
    <span lang="zh-Hans" className={`grid size-28 shrink-0 place-content-center justify-items-center bg-mist font-cn leading-none text-cobalt ${chars.length > 4 ? 'grid-cols-[repeat(3,auto)] text-[31px]' : 'grid-cols-[repeat(2,auto)] text-[43px]'}`}>
      {chars.map((c, i) => <span key={i}>{c}</span>)}
    </span>
  )
}

/** Attribution demandée par les licences Creative Commons. */
export const Credit = ({ photo }: { photo: DishPhoto }) => (
  <a href={photo.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-cobalt focus-visible:outline-2 focus-visible:outline-current">{photo.by} ({photo.licence})</a>
)

export function CloseButton({ onClick, className = '' }: { onClick: () => void; className?: string }): ReactNode {
  return (
    <button type="button" aria-label={order.close} onClick={onClick} className={`grid size-11 shrink-0 cursor-pointer place-items-center focus-visible:outline-2 focus-visible:outline-current ${className}`}>
      <Icon name="close" className="size-6" />
    </button>
  )
}
