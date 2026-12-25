import { type ComponentProps, type ReactNode, type SyntheticEvent, useState } from 'react'
import { type CollisionDetection, DndContext, DragOverlay, type Modifier, MouseSensor, pointerWithin, TouchSensor, useDraggable, useDroppable, useSensor, useSensors } from '@dnd-kit/core'
import { toast } from 'sonner'
import { staffOrders } from '../../src/data/content'
import { fmt } from '../../src/lib/openStatus'
import type { Order, OrderStatus } from '../../src/lib/order'
import { ORDER_ICON } from './Status'
import { Card } from './ui/card'
import { cn } from './ui/utils'

/** Étapes où l'on peut lâcher un ticket. L'annulation reste dans le menu : un geste raté n'annule jamais une commande. */
const STEPS = ['new', 'preparing', 'ready', 'collected'] as const
type Step = (typeof STEPS)[number]
const BAR = 'barre-'
const inBar = (id: unknown) => String(id).startsWith(BAR)

/** Ce qui est sous le doigt ou le pointeur ; la barre du bas passe devant ce qu'elle recouvre. */
const underPointer: CollisionDetection = (args) => pointerWithin(args).sort((a, b) => Number(inBar(b.id)) - Number(inBar(a.id)))

/** L'étiquette déplacée est plus petite que le ticket : on l'amène sous le pointeur, ou juste au-dessus du doigt qui la cacherait. */
const toPointer: Modifier = ({ activatorEvent, draggingNodeRect: rect, transform }) => {
  const touch = !!activatorEvent && 'touches' in activatorEvent
  const at = touch ? (activatorEvent as TouchEvent).touches[0] : (activatorEvent as MouseEvent | null)
  return at && rect ? { ...transform, x: transform.x + at.clientX - rect.left - 32, y: transform.y + at.clientY - rect.top - (touch ? 104 : 32) } : transform
}

/** Au clavier et au lecteur d'écran, les boutons du ticket font la même chose, et le message de confirmation est lu. */
const silent = { onDragStart: () => undefined, onDragOver: () => undefined, onDragEnd: () => undefined, onDragCancel: () => undefined }

function BarStep({ step }: { step: Step }) {
  const { setNodeRef, isOver } = useDroppable({ id: BAR + step, data: { step } })
  const Icon = ORDER_ICON[step]
  return (
    <div ref={setNodeRef} className={cn('flex min-h-16 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-primary/40 px-1 text-center text-xs font-medium transition-colors md:flex-row md:gap-2 md:text-sm', step !== 'collected' && 'md:hidden', isOver && 'border-solid border-primary bg-primary text-primary-foreground')}>
      <Icon className="size-5 shrink-0" />{staffOrders.status[step]}
    </div>
  )
}

/**
 * Glisser un ticket d'une étape à l'autre, dans les deux sens. Souris : tout de suite ; doigt : après un court appui, pour que la page défile normalement.
 * Pendant le geste, une barre en bas propose « Remise », et sur téléphone, où les colonnes s'empilent, toutes les étapes.
 */
export function OrderDrag({ orders, onMove, children }: { orders: Order[]; onMove: (o: Order, status: OrderStatus) => void; children: ReactNode }) {
  const [id, setId] = useState<string | null>(null)
  const [overBar, setOverBar] = useState(false)
  const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 8 } }), useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }))
  const held = orders.find((o) => o.id === id)
  const stop = () => {
    setId(null)
    setOverBar(false)
  }
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={underPointer}
      autoScroll={!overBar}
      accessibility={{ announcements: silent, screenReaderInstructions: { draggable: '' } }}
      onDragStart={({ active }) => {
        toast.dismiss() // un message resté affiché couvrirait la barre
        setId(String(active.id))
      }}
      onDragOver={({ over }) => setOverBar(inBar(over?.id))}
      onDragCancel={stop}
      onDragEnd={({ active, over }) => {
        stop()
        const order = orders.find((o) => o.id === active.id) // telle qu'elle est maintenant : un autre écran a pu la faire avancer pendant le geste
        const step = over?.data.current?.step as Step | undefined
        if (order && step && step !== order.status) onMove(order, step)
      }}
    >
      {children}
      {held && (
        <div aria-hidden className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 gap-2 border-t bg-card p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-lg motion-safe:animate-in motion-safe:fade-in motion-safe:duration-150 md:grid-cols-1 lg:left-28 xl:left-60">
          {STEPS.map((step) => <BarStep key={step} step={step} />)}
        </div>
      )}
      <DragOverlay dropAnimation={null} modifiers={[toPointer]} zIndex={40}>
        {held && (
          <div className="w-fit max-w-full cursor-grabbing rounded-xl border bg-card px-4 py-3 shadow-xl">
            <p className="text-2xl leading-none font-semibold tabular-nums">{fmt(held.time)}</p>
            <p className="mt-1.5 truncate text-sm font-medium">N° {held.number}, {held.name}</p>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}

/** Colonne où lâcher un ticket ; elle s'éclaire quand le ticket changerait d'étape. */
export function DropColumn({ step, className, ...p }: { step: Step } & ComponentProps<'section'>) {
  const { setNodeRef, isOver, active } = useDroppable({ id: step, data: { step } })
  return <section ref={setNodeRef} className={cn('-m-2 rounded-xl p-2 transition-colors', isOver && active?.data.current?.status !== step && 'bg-primary/10 ring-2 ring-primary/40', className)} {...p} />
}

/** Ticket qu'on saisit n'importe où, sauf sur ses boutons, son téléphone et son menu. */
export function DragCard({ order, className, ...p }: { order: Order } & ComponentProps<typeof Card>) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: order.id, data: { status: order.status } })
  const grab = Object.fromEntries(Object.entries(listeners ?? {}).map(([name, start]) => [name, (e: SyntheticEvent) => {
    if (!(e.target as Element).closest('a, button, [role=menu]')) start(e)
  }]))
  return <Card ref={setNodeRef} className={cn('cursor-grab touch-manipulation select-none [-webkit-touch-callout:none]', isDragging && 'opacity-40', className)} {...grab} {...p} />
}
