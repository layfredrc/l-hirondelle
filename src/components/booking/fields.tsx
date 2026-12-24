import type { ComponentProps, ReactNode } from 'react'

/** Champs de Fleur : boîte à bord fin, angles droits, couleur héritée (blanc sur le bleu, encre sur le papier). */
export const fieldClass =
  'h-12 w-full border border-current/60 bg-transparent px-3 text-base hover:border-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current'

/** Bouton bordé du site : s'inverse au survol. */
const borderedBase =
  'inline-flex h-12 cursor-pointer items-center justify-center gap-3 border px-6 text-base uppercase tracking-[0.06em] whitespace-nowrap transition-colors duration-200 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-4'
export const borderedInk = `${borderedBase} border-ink hover:bg-ink hover:text-paper focus-visible:outline-ink`
export const borderedPaper = `${borderedBase} border-paper hover:bg-paper hover:text-cobalt focus-visible:outline-paper`

export function Field({ label, className = '', children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-base">{label}</span>
      {children}
    </label>
  )
}

export function Select({ className = '', children, ...p }: ComponentProps<'select'>) {
  return (
    <span className="relative block">
      <select {...p} className={`${fieldClass} cursor-pointer appearance-none pr-10 [&>option]:bg-paper [&>option]:text-ink ${className}`}>
        {children}
      </select>
      <svg viewBox="0 0 14 8" className="pointer-events-none absolute top-1/2 right-3 w-3.5 -translate-y-1/2" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="M1 1l6 6 6-6" />
      </svg>
    </span>
  )
}
