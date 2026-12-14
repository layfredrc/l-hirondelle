import { useEffect, useRef, type MouseEvent } from 'react'
import { fullMenu, PRICE_TBC } from '../data/content'
import { SpiceGauge } from './SpiceGauge'

/**
 * La Carte complète : tiroir latéral (plein écran sur mobile) sur papier.
 * <dialog> natif : Esc, piège de focus et fond inerte gratuits. Clic hors du tiroir = clic sur le
 * <dialog> lui-même (son ::backdrop), le contenu le remplit entièrement.
 * data-lenis-prevent : Lenis laisse la molette / le toucher au scroll natif du tiroir ;
 * overflow hidden sur <html> fige la page derrière.
 */
export function FullMenuModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      bodyRef.current?.scrollTo(0, 0)
    }
    if (!open && dialog.open) dialog.close()
    document.documentElement.style.overflow = open ? 'hidden' : ''
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [open])

  const jump = (id: string) => {
    const target = document.getElementById(`carte-${id}`)
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
    if (target) bodyRef.current?.scrollTo({ top: target.offsetTop - (headRef.current?.offsetHeight ?? 0), behavior: smooth ? 'smooth' : 'auto' })
  }

  const onBackdrop = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      data-lenis-prevent
      aria-labelledby="carte-complete-titre"
      onClose={onClose}
      onClick={onBackdrop}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-none bg-paper text-ink transition-[translate] duration-500 ease-out backdrop:bg-ink/45 starting:open:translate-x-full motion-reduce:transition-none md:w-[38rem]"
    >
      <div ref={bodyRef} className="relative h-full overflow-y-auto overscroll-contain">
        <header ref={headRef} className="sticky top-0 z-10 border-b border-cobalt/15 bg-paper/95 px-6 pt-5 backdrop-blur-sm md:px-10 md:pt-8">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="font-caps text-base font-semibold tracking-[0.04em] text-ink-muted">{fullMenu.eyebrow}</p>
              <h2 id="carte-complete-titre" className="mt-2 font-serif text-5xl leading-none font-medium text-cobalt md:text-6xl">
                {fullMenu.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={fullMenu.closeLabel}
              className="-mr-2 grid size-11 shrink-0 cursor-pointer place-items-center text-cobalt transition-[color,rotate] duration-300 hover:rotate-90 hover:text-vermilion focus-visible:outline-2 focus-visible:outline-vermilion"
            >
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </div>
          <nav aria-label="Sections de la carte" className="-mx-6 mt-4 flex gap-2 overflow-x-auto px-6 pb-4 md:mx-0 md:flex-wrap md:px-0">
            {fullMenu.sections.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => jump(section.id)}
                className="inline-flex h-11 shrink-0 cursor-pointer items-center border border-cobalt/20 px-4 font-caps text-base font-semibold tracking-[0.04em] whitespace-nowrap text-cobalt transition-colors duration-300 hover:border-cobalt hover:bg-cobalt hover:text-paper"
              >
                {section.label}
              </button>
            ))}
          </nav>
        </header>

        <div className="px-6 pb-16 md:px-10">
          {fullMenu.sections.map((section) => (
            <section key={section.id} id={`carte-${section.id}`} aria-labelledby={`carte-${section.id}-titre`} className="pt-10">
              <h3 id={`carte-${section.id}-titre`} className="font-serif text-3xl font-medium text-cobalt md:text-4xl">
                {section.label}
              </h3>
              <ul className="mt-3 divide-y divide-cobalt/10">
                {section.items.map((item) => (
                  <li key={item.name} className="grid grid-cols-[1fr_auto] gap-x-6 py-4">
                    <div>
                      <p className="font-serif text-xl leading-snug text-ink">
                        {item.cn && (
                          <span lang="zh-Hans" className="mr-2 font-cn text-lg text-cobalt">
                            {item.cn}
                          </span>
                        )}
                        {item.name}
                      </p>
                      {item.note && <p className="mt-1 max-w-[46ch] text-base leading-relaxed md:text-lg text-ink-soft">{item.note}</p>}
                      {item.spice !== undefined && (
                        <div className="mt-2">
                          <SpiceGauge level={item.spice} className="h-5" />
                        </div>
                      )}
                    </div>
                    <p className="font-serif text-lg whitespace-nowrap text-ink tabular-nums">{item.price ?? PRICE_TBC}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </dialog>
  )
}
