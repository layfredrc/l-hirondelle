import { useEffect, type ReactNode } from 'react'
import { booking, contact, order } from '../../data/content'
import { connectShop, useShopConnection } from '../../lib/orderStore'
import { link } from './parts'

/** Attend l'état de la boutique. Serveur muet : on renvoie vers le téléphone, jamais vers un panier qui ne partira pas. */
export function ShopGate({ children }: { children: ReactNode }) {
  const connection = useShopConnection()
  useEffect(() => connectShop(), [])
  if (connection === 'ready' || connection === 'stale') return children
  return (
    <main className="min-h-[46rem] px-6 pt-32 md:pt-40">
      <h1 className="text-[34px] leading-[1.1] uppercase md:text-[48px]">{order.title}</h1>
      <p role="status" className="mt-6">
        {connection === 'loading' ? booking.loading : <>{order.offline} {contact.phone && <a href={`tel:${contact.phone.tel}`} className={`${link} whitespace-nowrap tabular-nums`}>{contact.phone.display}</a>}</>}
      </p>
    </main>
  )
}
