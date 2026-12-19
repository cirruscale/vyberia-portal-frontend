import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { zoneLabel, formatWeight } from '@/lib/delivery'
import { useCmsAuth } from '@/lib/context/CmsAuthContext'
import { cmsOrders } from '@/lib/api/orders'
import { OrderStatusBadge, AdvanceStatusBadge } from '@/components/ui/Badge'
import { Pagination } from '@/components/ui/Pagination'
import { Button } from '@/components/ui/Button'
import type { Order } from '@/lib/types'
import { describeUpdate, orderHistory, updateTime } from '@/lib/orderUpdates'

const th = 'text-left px-4 py-3.5 text-xs font-semibold text-slate-500 whitespace-nowrap'
const td = 'px-4 py-3.5'

const WALLET_NAMES: Record<string, string> = { bkash: 'bKash', nagad: 'Nagad', rocket: 'Rocket' }
const walletName = (w?: string) => (w ? WALLET_NAMES[w] ?? w : 'bKash')

const PAYMENT_LABELS: Record<string, string> = {
  unpaid: 'Unpaid', advance_paid: 'Advance paid', advance_rejected: 'Advance rejected', paid: 'Fully paid',
}
const paymentLabel = (p: string) => PAYMENT_LABELS[p] ?? p

const taka = (n: number) => `৳${n.toLocaleString('en-IN')}`

const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })

const inputCls = 'border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-brand'

export default function CMSOrdersPage() {
  const { user, loading: authLoading } = useCmsAuth()
  const navigate = useNavigate()
  const [items, setItems] = useState<Order[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [advanceFilter, setAdvanceFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  useEffect(() => {
    if (!authLoading && !user) navigate('/cms/login', { replace: true })
  }, [user, authLoading, navigate])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await cmsOrders.list({
        page, page_size: 10,
        ...(statusFilter && { status: statusFilter }),
        ...(advanceFilter && { advance_status: advanceFilter }),
      })
      setItems(res.data?.items ?? [])
      setTotal(res.data?.total ?? 0)
      setTotalPages(res.data?.total_pages ?? 1)
    } finally { setLoading(false) }
  }, [page, statusFilter, advanceFilter])

  useEffect(() => { if (user) load() }, [user, load])

  return (
    <div className="flex flex-col h-full overflow-hidden px-6 py-5">
      <div className="mb-4 flex-shrink-0">
        <h1 className="text-2xl font-bold text-slate-900">Orders</h1>
        <p className="text-slate-500 text-sm mt-0.5">{total} total orders</p>
      </div>

      <div className="flex gap-3 mb-4 flex-shrink-0">
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }} className={inputCls}>
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select value={advanceFilter} onChange={e => { setAdvanceFilter(e.target.value); setPage(1) }} className={inputCls}>
          <option value="">All Advance</option>
          <option value="pending">Pending</option>
          <option value="submitted">Submitted</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="flex-1 min-h-0 bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
        {loading ? (
          <div className="flex-1 flex items-center justify-center text-slate-400">
            <div className="text-center">
              <div className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin mx-auto mb-3" style={{ borderColor: '#C4A87A', borderTopColor: 'transparent' }} />
              Loading...
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-slate-400">No orders found.</div>
        ) : (
          <div className="flex-1 overflow-auto">
            <table className="w-full min-w-[1400px] text-sm">
              <thead className="sticky top-0 z-10" style={{ background: '#F8FAFC' }}>
                <tr>
                  <th className={th}>Order # / Date</th>
                  <th className={th}>Customer</th>
                  <th className={th}>Delivery address</th>
                  <th className={th}>Items</th>
                  <th className={`${th} text-right`}>Amount</th>
                  <th className={th}>bKash advance</th>
                  <th className={th}>Status</th>
                  <th className={th}>Notes</th>
                  <th className={`${th} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map(o => {
                  const a = o.shipping_address
                  return (
                    <tr key={o.id} className="align-top hover:bg-slate-50 transition-colors">
                      <td className={td}>
                        <p className="font-mono text-xs font-semibold text-slate-700">{o.order_number}</p>
                        <p className="text-xs text-slate-400 mt-1">{fmtDateTime(o.created_at)}</p>
                      </td>
                      <td className={td}>
                        <p className="font-medium text-slate-900">{a?.full_name || '—'}</p>
                        {a?.phone && <a href={`tel:${a.phone}`} className="text-xs text-brand hover:underline">{a.phone}</a>}
                        <p className="text-[11px] text-slate-400 mt-1">{o.user?.email || (o.user_id ? 'Account linked' : 'No account')}</p>
                      </td>
                      <td className={`${td} max-w-[240px]`}>
                        <p className="text-slate-700">{a?.address_line1}</p>
                        {a?.address_line2 && <p className="text-xs text-slate-500">{a.address_line2}</p>}
                        <p className="text-xs text-slate-500">{[a?.city, a?.postal_code].filter(Boolean).join(' ')}</p>
                      </td>
                      <td className={`${td} max-w-[260px]`}>
                        <ul className="space-y-0.5">
                          {o.items.map(it => (
                            <li key={it.id} className="text-slate-700">
                              {it.product_title} <span className="text-slate-400">× {it.quantity}</span>
                              <span className="block text-[11px] text-slate-400 font-mono">{it.sku} · {taka(it.unit_price)} each</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className={`${td} text-right whitespace-nowrap`}>
                        <p className="font-semibold text-slate-900">{taka(o.total_amount)}</p>
                        <p className="text-[11px] text-slate-400">Items {taka(o.subtotal_amount)}</p>
                        <p className="text-[11px] text-slate-400">Delivery {taka(o.delivery_fee)}{o.delivery_zone ? ` · ${zoneLabel(o.delivery_zone)}` : ''}{o.total_weight_grams ? ` · ${formatWeight(o.total_weight_grams)}` : ''}</p>
                        <p className="text-xs text-slate-600 mt-1">Due on delivery {taka(o.due_amount)}</p>
                      </td>
                      <td className={td}>
                        <AdvanceStatusBadge status={o.advance_payment_status} />
                        <p className="text-xs text-slate-600 mt-1.5">{taka(o.delivery_advance_amount)} via {walletName(o.advance_payment_method)}</p>
                        <p className="text-xs mt-0.5">
                          <span className="text-slate-400">TrxID </span>
                          <span className="font-mono font-semibold text-slate-800 select-all">{o.advance_transaction_id || '—'}</span>
                        </p>
                      </td>
                      <td className={td}>
                        <OrderStatusBadge status={o.status} />
                        <p className="text-[11px] text-slate-400 mt-1.5">{paymentLabel(o.payment_status)}</p>
                        <p className="text-[11px] text-slate-400">{o.stock_deducted ? 'Stock taken' : 'Stock not taken'}</p>
                      </td>
                      <td className={`${td} max-w-[200px] text-xs text-slate-600 whitespace-pre-line`}>
                        {o.notes || <span className="text-slate-300">—</span>}
                        {o.advance_notes && <p className="mt-1 text-slate-400">Advance: {o.advance_notes}</p>}
                      </td>
                      <td className={`${td} text-right`}>
                        <button onClick={() => setSelectedOrder(o)} className="text-xs font-medium text-brand hover:text-brand-dark transition-colors">Manage</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex-shrink-0">
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      {selectedOrder && (
        <OrderManageModal order={selectedOrder} onClose={() => setSelectedOrder(null)} onSaved={() => { setSelectedOrder(null); load() }} />
      )}
    </div>
  )
}

// Stock is taken when an order moves to processing, so that step can fail when
// another order has already used the stock.
function stockErrorMessage(err: unknown): string {
  const text = err instanceof Error ? err.message : 'Update failed'
  return /insufficient stock/i.test(text)
    ? 'Not enough stock to process this order. Restock the products first, then try again.'
    : text
}

function OrderManageModal({ order, onClose, onSaved }: { order: Order; onClose: () => void; onSaved: () => void }) {
  const [newStatus, setNewStatus] = useState(order.status)
  const [notes, setNotes] = useState('')
  const [advanceStatus, setAdvanceStatus] = useState<'verified' | 'rejected'>('verified')
  const [advanceNotes, setAdvanceNotes] = useState('')
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [updatingAdvance, setUpdatingAdvance] = useState(false)
  const [msg, setMsg] = useState('')
  const [msgIsError, setMsgIsError] = useState(false)

  const inputCls = 'w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand'

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setUpdatingStatus(true)
    try {
      await cmsOrders.updateStatus(order.id, newStatus, notes)
      setMsgIsError(false)
      setMsg('Status updated successfully')
      setTimeout(onSaved, 1200)
    } catch (err) {
      setMsgIsError(true)
      setMsg(stockErrorMessage(err))
    } finally { setUpdatingStatus(false) }
  }

  const handleAdvanceVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setUpdatingAdvance(true)
    try {
      await cmsOrders.verifyAdvance(order.id, advanceStatus, advanceNotes)
      setMsgIsError(false)
      setMsg(`Advance payment ${advanceStatus}`)
      setTimeout(onSaved, 1200)
    } catch (err) {
      setMsgIsError(true)
      setMsg(stockErrorMessage(err))
    } finally { setUpdatingAdvance(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900">{order.order_number}</h2>
            <p className="text-sm text-slate-500">৳{order.total_amount.toLocaleString()}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Customer, address and payment */}
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Customer</p>
              <p className="font-medium text-slate-900">{order.shipping_address?.full_name}</p>
              <a href={`tel:${order.shipping_address?.phone}`} className="text-brand hover:underline">{order.shipping_address?.phone}</a>
              <p className="text-slate-600 mt-2">{order.shipping_address?.address_line1}</p>
              {order.shipping_address?.address_line2 && <p className="text-slate-600">{order.shipping_address.address_line2}</p>}
              <p className="text-slate-600">{[order.shipping_address?.city, order.shipping_address?.postal_code].filter(Boolean).join(' ')}</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">bKash advance</p>
              <p className="text-slate-600">TrxID <span className="font-mono font-semibold text-slate-900 select-all">{order.advance_transaction_id || '—'}</span></p>
              <p className="text-slate-600">Amount {taka(order.delivery_advance_amount)}</p>
              <p className="text-slate-600">Due on delivery {taka(order.due_amount)}</p>
              <p className="text-slate-600">{paymentLabel(order.payment_status)}</p>
              <p className="text-xs text-slate-400 mt-1">Placed {fmtDateTime(order.created_at)}</p>
            </div>
          </div>
          {order.notes && (
            <div className="rounded-xl border border-slate-200 p-4 text-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Customer note</p>
              <p className="text-slate-700 whitespace-pre-line">{order.notes}</p>
            </div>
          )}

          {/* Items */}
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Order Items</p>
            {order.items.map(item => (
              <div key={item.id} className="flex justify-between text-sm py-1.5">
                <span className="text-slate-700">{item.product_title} <span className="text-slate-400">×{item.quantity}</span></span>
                <span className="font-medium text-slate-900">৳{item.subtotal.toLocaleString()}</span>
              </div>
            ))}
          </div>

          {/* History, as the customer sees it */}
          {orderHistory(order).length > 0 && (
            <div className="border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Updates the customer sees</p>
              <ol className="space-y-2.5">
                {orderHistory(order).map(u => (
                  <li key={u.id} className="text-sm">
                    <p className="font-medium text-slate-800">{describeUpdate(u)}</p>
                    {u.note && <p className="text-slate-600 whitespace-pre-line">{u.note}</p>}
                    <p className="text-xs text-slate-400">{u.actor === 'customer' ? 'Customer' : 'Team'} · {updateTime(u.created_at)}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Status update */}
          <form onSubmit={handleStatusUpdate} className="border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Update Status</p>
            <select value={newStatus} onChange={e => setNewStatus(e.target.value as typeof newStatus)} className={`${inputCls} mb-3`}>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Note for the customer (optional)" className={`${inputCls} mb-1`} />
            <p className="text-xs text-slate-400 mb-3">The status and this note show on the customer's order page.</p>
            <Button type="submit" loading={updatingStatus} size="sm">Update Status</Button>
          </form>

          {/* Advance verification */}
          {['submitted', 'pending'].includes(order.advance_payment_status) && order.payment_method === 'delivery_advance_cod' && (
            <form onSubmit={handleAdvanceVerify} className="rounded-xl p-4" style={{ background: '#F5EDE0', border: '1px solid #C4A87A' }}>
              <p className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: '#9A7A5A' }}>Verify Advance Payment</p>
              {order.advance_transaction_id && (
                <p className="text-xs text-brand mb-3 font-medium">TRX: {order.advance_transaction_id} via {order.advance_payment_method}</p>
              )}
              <select value={advanceStatus} onChange={e => setAdvanceStatus(e.target.value as 'verified' | 'rejected')} className={`${inputCls} mb-3`}>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
              </select>
              <input value={advanceNotes} onChange={e => setAdvanceNotes(e.target.value)} placeholder="Note for the customer (optional)" className={`${inputCls} mb-1`} />
              <p className="text-xs text-slate-400 mb-3">The result and this note show on the customer's order page.</p>
              <Button type="submit" loading={updatingAdvance} size="sm">Submit Verification</Button>
            </form>
          )}

          {msg && (
            <div
              role={msgIsError ? 'alert' : 'status'}
              className={`rounded-lg px-4 py-3 text-sm font-medium ${msgIsError ? 'text-red-700' : 'text-green-700'}`}
              style={msgIsError ? { background: '#FEF2F2', border: '1px solid #FECACA' } : { background: '#F0FDF4', border: '1px solid #BBF7D0' }}
            >
              {msg}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
