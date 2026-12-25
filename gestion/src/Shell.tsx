import type { ReactNode } from 'react'
import { BellIcon, BellOffIcon, BirdIcon, CalendarDaysIcon, ExternalLinkIcon, HistoryIcon, LayoutDashboardIcon, LogOutIcon, RotateCcwIcon, ShoppingBagIcon, TriangleAlertIcon, UsersIcon, Volume2Icon } from 'lucide-react'
import { bookingHref, orderHref, staff, staffClients, staffHistory, staffHome, staffOrders } from '../../src/data/content'
import { logout, resetDemo, useConnection } from '../../src/lib/bookingStore'
import { resetCustomers } from '../../src/lib/historyStore'
import { resetOrders, useBoard, useBoardConnection } from '../../src/lib/orderStore'
import { attempt } from './attempt'
import { setSound, useSound } from './chime'
import { Badge } from './ui/badge'
import { Button } from './ui/button'

const NAV = [
  { id: 'accueil', label: staffHome.title, Icon: LayoutDashboardIcon },
  { id: 'commandes', label: staffOrders.title, Icon: ShoppingBagIcon },
  { id: 'reservations', label: staff.title, Icon: CalendarDaysIcon },
  { id: 'clients', label: staffClients.title, Icon: UsersIcon },
  { id: 'historique', label: staffHistory.title, Icon: HistoryIcon },
] as const
export type ScreenId = (typeof NAV)[number]['id']

/** Le libellé ne tient que dans la barre large ; ailleurs, le picto et son nom pour les lecteurs d'écran. */
const tool = 'xl:w-full xl:justify-start max-xl:size-10 max-xl:px-0'
const Text = ({ children }: { children: string }) => <span className="max-xl:sr-only">{children}</span>

function Alert({ children }: { children: string }) {
  return <p role="alert" className="flex items-center justify-center gap-2 bg-destructive px-4 py-2 text-center text-sm font-medium text-white"><TriangleAlertIcon className="size-4 shrink-0" />{children}</p>
}

/** Cadre commun. Une seule navigation : barre latérale sur ordinateur et tablette, onglets en bas sur téléphone. */
export function Shell({ current, waiting, news, children }: { current: ScreenId; /** Commandes à accepter. */ waiting: number; /** Réservations du site pas encore vues. */ news: number; children: ReactNode }) {
  const connection = useConnection()
  const boardConnection = useBoardConnection()
  const { printer } = useBoard()
  const sound = useSound()
  const lost = connection === 'stale' || boardConnection === 'stale' || boardConnection === 'offline'
  const badges: Partial<Record<ScreenId, { n: number; color: string }>> = { commandes: { n: waiting, color: 'bg-amber-400 text-amber-950' }, reservations: { n: news, color: 'bg-primary text-primary-foreground' } }
  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[7rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="z-20 flex items-center gap-2 border-b bg-card px-4 py-2 max-lg:sticky max-lg:top-0 max-lg:justify-between lg:sticky lg:top-0 lg:h-svh lg:flex-col lg:items-stretch lg:gap-6 lg:border-r lg:border-b-0 lg:px-3 lg:py-5">
        <div className="flex items-center gap-2 lg:max-xl:flex-col xl:px-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><BirdIcon className="size-5" /></span>
          <span className="font-semibold tracking-tight lg:max-xl:sr-only">{staffHome.brand}</span>
          <Badge variant="warning" title={staffHome.testText}>{staffHome.test}</Badge>
        </div>
        <nav aria-label={staffOrders.views} className="max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-20 max-lg:flex max-lg:border-t max-lg:bg-card max-lg:pb-[env(safe-area-inset-bottom)] lg:grid lg:grid-cols-[minmax(0,1fr)] lg:gap-1">
          {NAV.map(({ id, label, Icon }) => (
            <a key={id} href={`#${id}`} aria-current={current === id ? 'page' : undefined} className="relative flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-[current=page]:text-primary lg:hover:bg-accent lg:aria-[current=page]:bg-primary/10 xl:min-h-10 xl:flex-none xl:flex-row xl:justify-start xl:gap-3 xl:px-3 xl:text-sm">
              <Icon className="size-5 shrink-0" />
              {label}
              {!!badges[id]?.n && <span className={`absolute top-1 left-1/2 ml-1.5 grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-xs font-semibold tabular-nums xl:static xl:ml-auto ${badges[id].color}`}>{badges[id].n}</span>}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1 lg:mt-auto lg:flex-col xl:items-stretch">
          <p className="px-3 pb-2 text-xs text-muted-foreground max-xl:hidden">{staffHome.testText}</p>
          {resetDemo && (
            <>
              <Button variant="ghost" className="justify-start max-xl:hidden" asChild><a href={bookingHref} target="_blank"><ExternalLinkIcon />{staffHome.siteBooking}<span className="sr-only"> (nouvel onglet)</span></a></Button>
              <Button variant="ghost" className="justify-start max-xl:hidden" asChild><a href={orderHref} target="_blank"><ExternalLinkIcon />{staffHome.siteOrder}<span className="sr-only"> (nouvel onglet)</span></a></Button>
              <Button variant="ghost" className={tool} onClick={() => void attempt(async () => { await resetDemo?.(); await resetOrders?.(); await resetCustomers?.() })}><RotateCcwIcon /><Text>{staff.reset}</Text></Button>
            </>
          )}
          <Button variant="ghost" className={tool} onClick={() => setSound(sound === 'off')}>{sound === 'off' ? <BellOffIcon className="text-destructive" /> : <BellIcon />}<Text>{sound === 'off' ? staffOrders.soundOff : staffOrders.soundOn}</Text></Button>
          {logout && <Button variant="ghost" className={tool} onClick={() => void attempt(async () => logout?.())}><LogOutIcon /><Text>{staff.logout}</Text></Button>}
        </div>
      </aside>
      <div className="min-w-0 max-lg:pb-24">
        {lost && <Alert>{staff.stale}</Alert>}
        {printer && printer !== 'ok' && <Alert>{staffOrders.printer[printer]}</Alert>}
        {sound === 'blocked' && <p role="status" className="flex items-center justify-center gap-2 bg-foreground px-4 py-2 text-center text-sm font-medium text-background"><Volume2Icon className="size-4 shrink-0" />{staffOrders.soundBlocked}</p>}
        <main className="mx-auto max-w-7xl px-4 py-6 md:px-6 lg:px-8">{boardConnection === 'loading' ? <div role="status" className="h-96 rounded-xl bg-muted motion-safe:animate-pulse"><span className="sr-only">{staff.loading}</span></div> : children}</main>
      </div>
    </div>
  )
}
