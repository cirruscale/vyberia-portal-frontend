import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { orders } from '@/lib/api/orders'
import { useAuth } from '@/lib/context/AuthContext'
import { OrderStatusBadge, AdvanceStatusBadge } from '@/components/ui/Badge'
import { Pagination } from '@/components/ui/Pagination'
import { Icon } from '@/components/ui/Icon'
import { taka, shortDate } from '@/lib/format'
import type { Order } from '@/lib/types'

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth()
  const [items, setItems] = useState<Order[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) { if (!authLoading) setLoading(false); return }
    setLoading(true)
    orders.myOrders(page)
      .then(r => { setItems(r.data?.items ?? []); setTotalPages(r.data?.total_pages ?? 1) })
      .finally(() => setLoading(false))
  }, [user, page, authLoading])

  if (authLoading || loading) return (
    <div className="shell max-w-[860px] pt-8 space-y-3">
      <div className="h-12 w-56 rounded skeleton-shimmer mb-6" />
      {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-28 rounded-2xl skeleton-shimmer" />)}
    </div>
  )

  if (!user) return (
    <div className="shell py-24 text-center">
      <h1 className="type-display text-[44px]">Sign in to track your orders</h1>
      <p className="text-ink-2 mt-2">Ordered as a guest? Sign in with the same mobile number and set a password.</p>
      <Link to="/login" className="btn btn-primary mt-6">Sign in</Link>
    </div>
  )

  return (
    <div className="shell max-w-[860px] pt-8">
      <h1 className="type-display text-[44px] md:text-[56px]">My orders</h1>

      {items.length === 0 ? (
        <div className="mt-8 rounded-2xl bg-mist py-20 px-6 text-center">
          <Icon name="box" className="w-10 h-10 mx-auto text-ink-3" />
          <p className="text-[20px] font-bold mt-4">No orders yet</p>
          <p className="text-ink-2 mt-1">Orders you place show up here so you can track them.</p>
          <Link to="/products" className="btn btn-primary mt-6">Start shopping</Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {items.map(order => (
            <li key={order.id}>
              <Link to={`/orders/${order.id}`} className="group flex items-center gap-4 rounded-2xl border border-line p-5 hover:border-brand transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-[17px] type-num group-hover:text-brand">{order.order_number}</p>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="text-[14px] text-ink-3 mt-1 type-num">
                    {shortDate(order.created_at)}, {order.items.length} item{order.items.length === 1 ? '' : 's'}
                  </p>
                  <p className="text-[14px] text-ink-2 mt-1 truncate">{order.items.map(i => i.product_title).join(', ')}</p>
                  <div className="mt-2"><AdvanceStatusBadge status={order.advance_payment_status} /></div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[18px] type-num">{taka(order.total_amount)}</p>
                  <Icon name="chevronRight" className="w-5 h-5 text-ink-3 ml-auto mt-2" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  )
}
