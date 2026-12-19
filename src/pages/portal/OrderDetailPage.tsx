import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { orders } from '@/lib/api/orders'
import { useAuth } from '@/lib/context/AuthContext'
import { OrderStatusBadge, AdvanceStatusBadge } from '@/components/ui/Badge'
import { OrderProgress } from '@/components/order/OrderProgress'
import { Icon } from '@/components/ui/Icon'
import { FormError } from '@/components/layout/AuthShell'
import { taka } from '@/lib/format'
import { zoneLabel, formatWeight } from '@/lib/delivery'
import { BkashPayBox } from '@/components/checkout/BkashPayBox'
import { describeUpdate, orderHistory, updateTime } from '@/lib/orderUpdates'
import type { Order, ShippingAddress } from '@/lib/types'

// Older orders may name Nagad or Rocket; new ones are bKash only.
const WALLETS: Record<string, string> = { bkash: 'bKash', nagad: 'Nagad', rocket: 'Rocket' }

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [params] = useSearchParams()
  const justPlaced = params.get('success') === '1'
  const { user, loading: authLoading } = useAuth()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)

  const [editingAddress, setEditingAddress] = useState(false)
  const [addrForm, setAddrForm] = useState<ShippingAddress | null>(null)
  const [savingAddr, setSavingAddr] = useState(false)
  const [addrErr, setAddrErr] = useState('')
  const [addrOk, setAddrOk] = useState('')

  const [editingPayment, setEditingPayment] = useState(false)
  const [payTrxId, setPayTrxId] = useState('')
  const [savingPayment, setSavingPayment] = useState(false)
  const [payErr, setPayErr] = useState('')
  const [payOk, setPayOk] = useState('')

  useEffect(() => {
    if (!user || !id) { if (!authLoading) setLoading(false); return }
    orders.get(id).then(r => setOrder(r.data ?? null)).catch(() => setOrder(null)).finally(() => setLoading(false))
  }, [user, id, authLoading])

  const handleCancel = async () => {
    if (!id || !confirm('Cancel this order? This cannot be undone.')) return
    setCancelling(true)
    try { const res = await orders.cancel(id); if (res.data) setOrder(res.data) } finally { setCancelling(false) }
  }

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id || !addrForm) return
    setSavingAddr(true); setAddrErr(''); setAddrOk('')
    try {
      const res = await orders.updateShippingAddress(id, addrForm)
      if (res.data) { setOrder(res.data); setEditingAddress(false); setAddrOk('Address saved.') }
    } catch (err) { setAddrErr(err instanceof Error ? err.message : 'We could not save the address.') }
    finally { setSavingAddr(false) }
  }

  const openEditPayment = () => {
    if (!order) return
    setPayTrxId(order.advance_transaction_id || '')
    setPayErr(''); setPayOk(''); setEditingPayment(true)
  }

  const handleSavePayment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id) return
    setSavingPayment(true); setPayErr(''); setPayOk('')
    try {
      const res = await orders.updatePaymentDetails(id, {
        payment_method: 'delivery_advance_cod',
        advance_payment_method: 'bkash',
        advance_transaction_id: payTrxId.trim(),
      })
      if (res.data) { setOrder(res.data); setEditingPayment(false); setPayOk('Payment details saved.') }
    } catch (err) { setPayErr(err instanceof Error ? err.message : 'We could not save the payment details.') }
    finally { setSavingPayment(false) }
  }

  if (authLoading || loading) return (
    <div className="shell max-w-[860px] pt-8 space-y-4">
      <div className="h-12 w-64 rounded skeleton-shimmer" />
      <div className="h-24 rounded-2xl skeleton-shimmer" />
      <div className="h-64 rounded-2xl skeleton-shimmer" />
    </div>
  )

  if (!user) return (
    <div className="shell py-24 text-center">
      <h1 className="type-display text-[44px]">Sign in to see this order</h1>
      <Link to="/login" className="btn btn-primary mt-6">Sign in</Link>
    </div>
  )

  if (!order) return (
    <div className="shell py-24 text-center">
      <h1 className="type-display text-[44px]">We couldn't find that order</h1>
      <Link to="/orders" className="btn btn-primary mt-6">See all orders</Link>
    </div>
  )

  const history = orderHistory(order)
  const a = order.shipping_address
  const pending = order.status === 'pending'
  const needsTrx = order.payment_method === 'delivery_advance_cod' && !order.advance_transaction_id && order.advance_payment_status !== 'verified'
  const card = 'rounded-2xl border border-line p-5 sm:p-6'
  const editBtn = 'text-[15px] font-semibold text-brand hover:underline underline-offset-2 cursor-pointer'

  return (
    <div className="shell max-w-[860px] pt-8">
      {justPlaced && (
        <div role="status" className="mb-6 rounded-2xl bg-leaf text-white p-5 flex items-center gap-4">
          <span className="w-10 h-10 rounded-full bg-white/20 grid place-items-center shrink-0"><Icon name="check" className="w-5 h-5 animate-checkmark" strokeWidth={2.6} /></span>
          <div>
            <p className="font-bold text-[17px]">Order placed</p>
            <p className="text-white/85 text-[15px]">We'll call {a.phone} to confirm before delivery.</p>
          </div>
        </div>
      )}

      <Link to="/orders" className="inline-flex items-center gap-1 text-[15px] text-ink-3 hover:text-ink mb-4">
        <Icon name="chevronLeft" className="w-4 h-4" />All orders
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="type-display text-[40px] md:text-[52px] type-num">{order.order_number}</h1>
          <p className="text-ink-3 mt-1">Placed {new Date(order.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className={`${card} mt-6`}><OrderProgress status={order.status} /></div>

      {needsTrx && pending && !editingPayment && (
        <div className="mt-4 rounded-2xl bg-brass/20 border border-brass p-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[15px]"><strong>Add your transaction ID</strong> so we can confirm your {taka(order.delivery_advance_amount)} advance.</p>
          <button onClick={openEditPayment} className="btn btn-primary h-10">Add transaction ID</button>
        </div>
      )}

      {(history.length > 0 || order.notes) && (
        <section className={`${card} mt-4`} aria-labelledby="updates-h">
          <h2 id="updates-h" className="font-bold text-[18px] mb-4">Updates</h2>
          {history.length > 0 ? (
            <ol className="space-y-4">
              {history.map((u, i) => (
                <li key={u.id} className="flex gap-3">
                  <span className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${i === 0 ? 'bg-brand' : 'bg-line'}`} aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-semibold text-[15px]">{describeUpdate(u)}</p>
                    {u.note && <p className="text-[15px] text-ink-2 mt-0.5 whitespace-pre-line">{u.note}</p>}
                    <p className="text-[13px] text-ink-3 mt-0.5">{u.actor === 'customer' ? 'You' : 'Vyberia team'} · {updateTime(u.created_at)}</p>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-[15px] text-ink-3">No updates yet. We'll post them here as your order moves along.</p>
          )}
          {order.notes && (
            <p className="mt-4 pt-4 border-t border-line text-[14px] text-ink-2"><span className="text-ink-3">Your note: </span>{order.notes}</p>
          )}
        </section>
      )}

      <div className="mt-4 grid md:grid-cols-2 gap-4 items-start">
        <section className={card} aria-labelledby="items-h">
          <h2 id="items-h" className="font-bold text-[18px] mb-4">Items</h2>
          <ul className="space-y-3">
            {order.items.map(item => (
              <li key={item.id} className="flex justify-between gap-4 text-[15px]">
                <span>{item.product_title} <span className="text-ink-3 type-num">× {item.quantity}</span></span>
                <span className="font-medium type-num whitespace-nowrap">{taka(item.subtotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 pt-4 border-t border-line space-y-2 text-[15px] type-num">
            <div className="flex justify-between"><dt className="text-ink-2">Subtotal</dt><dd>{taka(order.subtotal_amount)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-2">Delivery{order.delivery_zone && <span className="text-[13px] text-ink-3"> ({zoneLabel(order.delivery_zone)}{order.total_weight_grams ? ` · ${formatWeight(order.total_weight_grams)}` : ''})</span>}</dt><dd>{taka(order.delivery_fee)}</dd></div>
            <div className="flex justify-between pt-2 border-t border-line font-bold text-[17px]"><dt>Total</dt><dd>{taka(order.total_amount)}</dd></div>
          </dl>
        </section>

        <div className="space-y-4">
          <section className={card} aria-labelledby="pay-h">
            <div className="flex items-center justify-between mb-4">
              <h2 id="pay-h" className="font-bold text-[18px]">Payment</h2>
              {pending && order.delivery_advance_amount > 0 && order.advance_payment_status !== 'verified' && !editingPayment && <button onClick={openEditPayment} className={editBtn}>Edit</button>}
            </div>
            {payOk && !editingPayment && <p role="status" className="text-leaf font-medium mb-3">{payOk}</p>}
            {editingPayment ? (
              <form onSubmit={handleSavePayment} className="space-y-4">
                <BkashPayBox amount={order.delivery_advance_amount} />
                <label className="block"><span className="field-label">bKash transaction ID</span>
                  <input required value={payTrxId} onChange={e => setPayTrxId(e.target.value)} placeholder="e.g. 9FX7K2LQ1M" autoCapitalize="characters" className="field" />
                </label>
                <FormError message={payErr} />
                <div className="flex gap-2">
                  <button type="submit" disabled={savingPayment} className="btn btn-primary h-11">{savingPayment ? 'Saving…' : 'Save payment'}</button>
                  <button type="button" onClick={() => setEditingPayment(false)} className="btn btn-ghost h-11">Cancel</button>
                </div>
              </form>
            ) : (
              <dl className="space-y-2.5 text-[15px]">
                <div className="flex justify-between items-center gap-3"><dt className="text-ink-2">Advance</dt><dd><AdvanceStatusBadge status={order.advance_payment_status} /></dd></div>
                {order.advance_payment_method && <div className="flex justify-between"><dt className="text-ink-2">Wallet</dt><dd>{WALLETS[order.advance_payment_method] ?? order.advance_payment_method}</dd></div>}
                {order.advance_transaction_id && <div className="flex justify-between"><dt className="text-ink-2">Transaction ID</dt><dd className="font-semibold type-num">{order.advance_transaction_id}</dd></div>}
                {order.delivery_advance_amount > 0 && <div className="flex justify-between type-num"><dt className="text-ink-2">Advance amount</dt><dd>{taka(order.delivery_advance_amount)}</dd></div>}
                <div className="flex justify-between pt-3 border-t border-line font-bold text-[17px] type-num"><dt>Cash on delivery</dt><dd>{taka(order.due_amount)}</dd></div>
              </dl>
            )}
          </section>

          <section className={card} aria-labelledby="addr-h">
            <div className="flex items-center justify-between mb-4">
              <h2 id="addr-h" className="font-bold text-[18px]">Delivery address</h2>
              {pending && !editingAddress && <button onClick={() => { setAddrForm({ ...a }); setAddrErr(''); setAddrOk(''); setEditingAddress(true) }} className={editBtn}>Edit</button>}
            </div>
            {addrOk && !editingAddress && <p role="status" className="text-leaf font-medium mb-3">{addrOk}</p>}
            {editingAddress && addrForm ? (
              <form onSubmit={handleSaveAddress} className="space-y-4">
                <label className="block"><span className="field-label">Full name</span><input required value={addrForm.full_name} onChange={e => setAddrForm({ ...addrForm, full_name: e.target.value })} className="field" /></label>
                <label className="block"><span className="field-label">Mobile number</span><input required type="tel" value={addrForm.phone} onChange={e => setAddrForm({ ...addrForm, phone: e.target.value })} className="field" /></label>
                <label className="block"><span className="field-label">Address</span><input required value={addrForm.address_line1} onChange={e => setAddrForm({ ...addrForm, address_line1: e.target.value })} className="field" /></label>
                <label className="block"><span className="field-label">Flat, floor or landmark</span><input value={addrForm.address_line2 ?? ''} onChange={e => setAddrForm({ ...addrForm, address_line2: e.target.value })} className="field" /></label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block"><span className="field-label">City</span><input required value={addrForm.city} onChange={e => setAddrForm({ ...addrForm, city: e.target.value })} className="field" /></label>
                  <label className="block"><span className="field-label">Postcode</span><input value={addrForm.postal_code} onChange={e => setAddrForm({ ...addrForm, postal_code: e.target.value })} className="field" /></label>
                </div>
                <FormError message={addrErr} />
                <div className="flex gap-2">
                  <button type="submit" disabled={savingAddr} className="btn btn-primary h-11">{savingAddr ? 'Saving…' : 'Save address'}</button>
                  <button type="button" onClick={() => setEditingAddress(false)} className="btn btn-ghost h-11">Cancel</button>
                </div>
              </form>
            ) : (
              <address className="not-italic text-[15px] text-ink-2 leading-relaxed">
                <strong className="text-ink">{a.full_name}</strong><br />
                <span className="type-num">{a.phone}</span><br />
                {a.address_line1}{a.address_line2 && `, ${a.address_line2}`}<br />
                {a.city}{a.postal_code && ` ${a.postal_code}`}
              </address>
            )}
          </section>
        </div>
      </div>

      {pending && (
        <div className="mt-6 flex justify-end">
          <button onClick={handleCancel} disabled={cancelling} className="btn h-11 text-danger border-[1.5px] border-danger/40 hover:bg-danger/5">
            {cancelling ? 'Cancelling…' : 'Cancel order'}
          </button>
        </div>
      )}
    </div>
  )
}
