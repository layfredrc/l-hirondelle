import { useEffect, useRef, type MouseEvent } from 'react'

/**
 * <dialog> natif piloté par un booléen React : showModal (Esc, piège de focus, fond inerte),
 * page figée derrière (overflow hidden sur <html>) et clic sur le ::backdrop = fermeture.
 * Le <dialog> doit porter data-lenis-prevent pour garder son scroll natif.
 */
export function useDialog(open: boolean, onClose: () => void, onOpen?: () => void) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      onOpen?.()
    }
    if (!open && dialog.open) dialog.close()
    document.documentElement.style.overflow = open ? 'hidden' : ''
    return () => {
      document.documentElement.style.overflow = ''
    }
    // onOpen volontairement hors dépendances : il ne doit pas relancer l'effet
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const onBackdrop = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) onClose()
  }

  return { ref, onBackdrop }
}
