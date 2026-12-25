import { type ComponentType, useEffect, useState } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { refresh } from '../../src/lib/bookingStore'
import { useBoardConnection } from '../../src/lib/orderStore'
import Agenda from './Agenda'
import { queries } from './attempt'
import { useArrivals } from './chime'
import Clients from './Clients'
import HistoryPage from './HistoryPage'
import Home from './Home'
import Orders from './Orders'
import { type ScreenId, Shell } from './Shell'
import { StaffGate } from './StaffGate'

const SCREENS: Record<ScreenId, ComponentType> = { accueil: Home, commandes: Orders, reservations: Agenda, clients: Clients, historique: HistoryPage }
const current = (): ScreenId => {
  const id = window.location.hash.slice(1)
  return id in SCREENS ? (id as ScreenId) : 'accueil'
}

/** Back-office, en shadcn/ui : accueil et chiffres, commandes à emporter, réservations, clients, historique. */
export function GestionPage() {
  return (
    <QueryClientProvider client={queries}>
      <StaffGate><Screens /></StaffGate>
      <Toaster position="bottom-center" theme="light" mobileOffset={{ bottom: 84 }} />
    </QueryClientProvider>
  )
}

/** Les commandes sont suivies sur tous les écrans : une nouvelle sonne même quand on lit les réservations. */
function Screens() {
  const [id, setId] = useState(current)
  useEffect(() => {
    const read = () => {
      setId(current())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])
  const connection = useBoardConnection()
  useEffect(() => {
    if (connection === 'login') void refresh() // session finie : la réservation le constate aussi, et la connexion s'affiche
  }, [connection])
  const waiting = useArrivals(id === 'commandes')
  const Screen = SCREENS[id]
  return <Shell current={id} waiting={waiting}><Screen /></Shell>
}
