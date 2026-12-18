import type { Order, OrderUpdate } from './types'

const STATUS_TEXT: Record<string, string> = {
  pending: 'Order moved back to pending',
  paid: 'Payment received',
  processing: 'We are preparing your order',
  shipped: 'Your order is on the way',
  delivered: 'Order delivered',
  cancelled: 'Order cancelled',
}

const ADVANCE_TEXT: Record<string, string> = {
  verified: 'bKash advance verified',
  rejected: 'bKash advance could not be verified',
}

// The headline for one history entry, written for the customer.
export function describeUpdate(u: OrderUpdate): string {
  if (u.type === 'advance') return ADVANCE_TEXT[u.advance_status ?? ''] ?? 'Payment updated'
  if (u.status === 'cancelled' && u.actor === 'customer') return 'You cancelled this order'
  return STATUS_TEXT[u.status ?? ''] ?? 'Order updated'
}

// The order's history, newest first. Orders from before the history existed
// may only have an advance note, which is shown as a single entry.
export function orderHistory(order: Order): OrderUpdate[] {
  const list = [...(order.updates ?? [])].reverse()
  if (list.length === 0 && order.advance_notes && order.advance_verified_at) {
    list.push({
      id: 'legacy-advance', order_id: order.id, type: 'advance', actor: 'team',
      advance_status: order.advance_payment_status, note: order.advance_notes, created_at: order.advance_verified_at,
    })
  }
  return list
}

export function updateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
}
