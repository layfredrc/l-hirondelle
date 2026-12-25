import { BellRingIcon, CheckCheckIcon, ChefHatIcon, CircleCheckIcon, ClockIcon, type LucideIcon, ShoppingBagIcon, UserXIcon, XIcon } from 'lucide-react'
import { staff, staffOrders } from '../../src/data/content'
import type { Status } from '../../src/lib/booking'
import type { OrderStatus } from '../../src/lib/order'
import { Badge } from './ui/badge'

export const ORDER_ICON: Record<OrderStatus, LucideIcon> = { new: BellRingIcon, preparing: ChefHatIcon, ready: ShoppingBagIcon, collected: CheckCheckIcon, cancelled: XIcon }
const ORDER_COLOR = { new: 'warning', preparing: 'info', ready: 'success', collected: 'secondary', cancelled: 'muted' } as const
const BOOKING_ICON: Record<Status, LucideIcon> = { confirmed: ClockIcon, seated: CircleCheckIcon, noshow: UserXIcon, cancelled: XIcon }
const BOOKING_COLOR = { confirmed: 'info', seated: 'success', noshow: 'warning', cancelled: 'muted' } as const

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const Icon = ORDER_ICON[status]
  return <Badge variant={ORDER_COLOR[status]}><Icon />{staffOrders.status[status]}</Badge>
}
export function BookingStatus({ status, className }: { status: Status; className?: string }) {
  const Icon = BOOKING_ICON[status]
  return <Badge variant={BOOKING_COLOR[status]} className={className}><Icon />{staff.status[status]}</Badge>
}
