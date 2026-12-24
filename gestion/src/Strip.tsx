import { ExternalLinkIcon } from 'lucide-react'
import { staff } from '../../src/data/content'
import { logout } from '../../src/lib/bookingStore'
import { attempt } from './attempt'
import { Button } from './ui/button'

/** Bandeau d'essai en haut des deux écrans. `onReset` (démo) : remise à zéro et lien vers la page client ; sinon, déconnexion. */
export function Strip({ text, onReset, site }: { text: string; onReset: (() => Promise<void>) | null; site: string }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-2 border-b border-amber-200 bg-amber-50 px-4 py-1 text-center text-sm text-amber-950">
      <span>{text}</span>
      <span>
        {onReset && <Button variant="link" size="sm" onClick={() => void onReset()}>{staff.reset}</Button>}
        {logout && <Button variant="link" size="sm" onClick={() => attempt(async () => logout?.())}>{staff.logout}</Button>}
        {onReset && (
          <Button variant="link" size="sm" asChild>
            <a href={site} target="_blank">{staff.toSite}<ExternalLinkIcon /><span className="sr-only"> (nouvel onglet)</span></a>
          </Button>
        )}
      </span>
    </div>
  )
}
