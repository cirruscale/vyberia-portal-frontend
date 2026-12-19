import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useCart } from '@/lib/context/CartContext'
import { useAuth } from '@/lib/context/AuthContext'
import { orders, type CheckoutPayload } from '@/lib/api/orders'
import { products } from '@/lib/api/products'
import { Icon } from '@/components/ui/Icon'
import { BkashPayBox } from '@/components/checkout/BkashPayBox'
import { assetUrl, taka, orderAdvance } from '@/lib/format'
import { ZONES, zoneLabel, deliveryCharge, totalWeight, formatWeight } from '@/lib/delivery'
import { useDeliveryRates } from '@/lib/hooks/useDeliveryRates'
import type { DeliveryZone, Product } from '@/lib/types'

type Line = { product: Product; quantity: number; setQty: (n: number) => void }

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line p-4 sm:p-6" aria-labelledby={`step-${n}`}>
      <h2 id={`step-${n}`} className="flex items-center gap-3 font-bold text-[18px] mb-5">
        <span className="w-7 h-7 rounded-full bg-brand text-white text-[14px] grid place-items-center">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}

export default function CheckoutPage() {
  const { items: cartItems, syncToServer, clearCart, updateItem } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const buySlug = params.get('buy')
  const [buyQty, setBuyQty] = useState(() => Math.max(1, Number(params.get('qty') || 1)))
  const [zone, setZone] = useState<DeliveryZone>('inside_dhaka')
  const rates = useDeliveryRates()

  const [buyProduct, setBuyProduct] = useState<Product | null>(null)
  const [loadingBuy, setLoadingBuy] = useState(!!buySlug)
  const [form, setForm] = useState({
    full_name: '', phone: '', address_line1: '', address_line2: '',
    city: 'Dhaka', state: 'Dhaka', postal_code: '', country: 'Bangladesh',
  })
  const [trxId, setTrxId] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [placed, setPlaced] = useState<{ number: string; phone: string } | null>(null)

  useEffect(() => {
    if (user) setForm(f => ({ ...f, full_name: f.full_name || user.name, phone: f.phone || (user.phone ?? '') }))
  }, [user])

  useEffect(() => {
    if (!buySlug) return
    products.get(buySlug).then(r => setBuyProduct(r.data ?? null)).finally(() => setLoadingBuy(false))
  }, [buySlug])

  // The cart keeps product snapshots, so load the current price and advance
  // the server will charge.
  const [fresh, setFresh] = useState<Record<string, Product>>({})
  const cartKey = cartItems.map(i => i.product_id).join(',')
  useEffect(() => {
    if (buySlug || !cartKey) return
    Promise.all(cartKey.split(',').map(id => products.get(id).then(r => r.data).catch(() => undefined)))
      .then(list => setFresh(Object.fromEntries(list.filter((p): p is Product => !!p).map(p => [p.id, p]))))
  }, [buySlug, cartKey])

  const lines: Line[] = buySlug
    ? (buyProduct ? [{ product: buyProduct, quantity: Math.min(buyQty, buyProduct.stock_quantity || 1), setQty: setBuyQty }] : [])
    : cartItems.map(i => ({ product: fresh[i.product_id] ?? i.product, quantity: i.quantity, setQty: (n: number) => updateItem(i.product_id, n) }))
  const subtotal = lines.reduce((s, l) => s + l.product.price * l.quantity, 0)
  // The server works out the same charge from the zone and total weight.
  const weight = totalWeight(lines)
  const chargeFor = (z: DeliveryZone) => rates ? deliveryCharge(rates, z, weight) : null
  const delivery = chargeFor(zone)
  const noDelivery = rates !== null && delivery === null
  const total = subtotal + (delivery ?? 0)
  const advance = orderAdvance(lines.map(l => l.product), delivery ?? 0, total)
  const productAdvance = Math.max(0, advance - (delivery ?? 0))

  if (placed) return (
    <div className="shell max-w-[560px] py-20 text-center">
      <div className="w-16 h-16 rounded-full bg-leaf text-white grid place-items-center mx-auto">
        <Icon name="check" className="w-8 h-8 animate-checkmark" strokeWidth={2.5} />
      </div>
      <h1 className="type-display text-[44px] mt-6">Order placed</h1>
      <p className="text-ink-2 mt-2">Your order number is</p>
      <p className="text-[28px] font-bold text-brand type-num mt-1">{placed.number}</p>
      <p className="text-ink-2 mt-4 leading-relaxed">We'll call <strong className="text-ink">{placed.phone}</strong> to confirm before delivery. Keep the order number handy.</p>
      {!user && (
        <p className="mt-6 rounded-xl bg-mist p-4 text-[15px] text-ink-2">
          Want to track it? <Link to="/login" className="text-brand font-semibold underline underline-offset-2">Sign in with {placed.phone}</Link> and set a password.
        </p>
      )}
      <Link to="/products" className="btn btn-primary mt-8">Keep shopping</Link>
    </div>
  )

  if (loadingBuy) return <div className="shell py-24"><div className="h-[480px] rounded-2xl skeleton-shimmer" /></div>

  if (lines.length === 0) return (
    <div className="shell py-24 text-center">
      <h1 className="type-display text-[44px]">Nothing to check out</h1>
      <p className="text-ink-2 mt-2">{buySlug ? 'That product is no longer available.' : 'Your cart is empty.'}</p>
      <Link to="/products" className="btn btn-primary mt-8">Browse products</Link>
    </div>
  )

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (noDelivery) { setError(`We can't deliver this order ${zoneLabel(zone).toLowerCase()} yet. Please call us to order.`); return }
    if (advance > 0 && !trxId.trim()) { setError('Enter the bKash transaction ID to place the order.'); return }
    setError(''); setSubmitting(true)
    const payload: CheckoutPayload = {
      items: lines.map(l => ({ product_id: l.product.id, quantity: l.quantity })),
      shipping_address: form,
      delivery_zone: zone,
      ...(advance > 0
        ? { payment_method: 'delivery_advance_cod', advance_payment_method: 'bkash', advance_transaction_id: trxId.trim() }
        : { payment_method: 'cash_on_delivery' }),
      notes: notes.trim() || undefined,
    }
    try {
      if (user) {
        if (!buySlug) { await syncToServer(); delete payload.items }
        const res = await orders.checkout(payload)
        if (!buySlug) clearCart()
        if (res.data) navigate(`/orders/${res.data.id}?success=1`)
      } else {
        const res = await orders.guestCheckout({ ...payload, items: payload.items! })
        if (!buySlug) clearCart()
        if (res.data) setPlaced({ number: res.data.order_number, phone: form.phone })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not place the order. Check your details and try again.')
    } finally { setSubmitting(false) }
  }

  return (
    <div className="shell pt-6 md:pt-8 pb-28 lg:pb-0">
      <h1 className="type-display text-[36px] md:text-[56px]">Checkout</h1>
      {!user && (
        <p className="text-ink-2 mt-2">
          No account needed. Already have one? <Link to="/login" className="text-brand font-semibold underline underline-offset-2">Sign in</Link>
        </p>
      )}

      <form id="checkout-form" onSubmit={submit} className="mt-6 md:mt-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_400px] gap-6 md:gap-8 items-start">
        <div className="space-y-5 min-w-0">
          <Step n={1} title="Where should we deliver?">
            <fieldset className="mb-5">
              <legend className="field-label">Delivery area</legend>
              <div className="grid grid-cols-2 gap-3">
                {ZONES.map(z => {
                  const c = chargeFor(z.value)
                  const on = zone === z.value
                  return (
                    <label key={z.value} className={`rounded-xl border-[1.5px] p-3 sm:p-4 cursor-pointer transition-colors ${on ? 'border-brand bg-brand-soft' : 'border-line hover:border-ink-3'}`}>
                      <input type="radio" name="delivery_zone" value={z.value} checked={on} onChange={() => setZone(z.value)} className="sr-only" />
                      <span className="flex items-center gap-2 font-semibold text-[15px]">
                        <span className={`w-4 h-4 rounded-full border-2 grid place-items-center ${on ? 'border-brand' : 'border-ink-3'}`}>{on && <span className="w-2 h-2 rounded-full bg-brand" />}</span>
                        {z.label}
                      </span>
                      <span className="block mt-1 text-[14px] text-ink-2 type-num">{rates === null ? '…' : c === null ? 'Not available' : `Delivery ${taka(c)}`}</span>
                    </label>
                  )
                })}
              </div>
            </fieldset>
            <div className="grid sm:grid-cols-2 gap-4">
              <label><span className="field-label">Full name</span><input required autoComplete="name" value={form.full_name} onChange={set('full_name')} className="field" /></label>
              <label><span className="field-label">Mobile number</span><input required type="tel" autoComplete="tel" inputMode="tel" placeholder="01XXXXXXXXX" value={form.phone} onChange={set('phone')} className="field" /><span className="field-hint block">We call this number before delivery.</span></label>
              <label className="sm:col-span-2"><span className="field-label">Address</span><input required autoComplete="address-line1" placeholder="House, road, area" value={form.address_line1} onChange={set('address_line1')} className="field" /></label>
              <label className="sm:col-span-2"><span className="field-label">Flat, floor or landmark <span className="font-normal text-ink-3">(optional)</span></span><input autoComplete="address-line2" value={form.address_line2} onChange={set('address_line2')} className="field" /></label>
              <label><span className="field-label">City</span><input required autoComplete="address-level2" value={form.city} onChange={set('city')} className="field" /></label>
              <label><span className="field-label">Postcode <span className="font-normal text-ink-3">(optional)</span></span><input inputMode="numeric" autoComplete="postal-code" placeholder="1207" value={form.postal_code} onChange={set('postal_code')} className="field" /></label>
            </div>
          </Step>

          {advance > 0 && (
            <Step n={2} title={`Send ${taka(advance)} to confirm`}>
              <p className="text-ink-2 -mt-2 mb-4 type-num">
                {productAdvance > 0
                  ? <>That's the {taka(delivery ?? 0)} delivery charge plus a {taka(productAdvance)} advance.</>
                  : <>That's your delivery charge.</>}
                {' '}We accept bKash only for now. The rest is paid in cash when your order arrives.
              </p>
              <BkashPayBox amount={advance} />
              <label className="block mt-5">
                <span className="field-label">bKash transaction ID</span>
                <input required value={trxId} onChange={e => setTrxId(e.target.value)} placeholder="e.g. 9FX7K2LQ1M" autoCapitalize="characters" className="field" />
                <span className="field-hint block">Find it in the confirmation SMS from bKash after you send the money.</span>
              </label>
            </Step>
          )}

          <Step n={advance > 0 ? 3 : 2} title="Anything we should know?">
            <label className="block">
              <span className="sr-only">Delivery note</span>
              <textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Best time to call, gate code, landmark… (optional)" className="field" />
            </label>
          </Step>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-[140px] rounded-2xl bg-mist p-5 sm:p-6">
          <h2 className="font-bold text-[18px]">Your order</h2>
          <ul className="mt-4 space-y-3">
            {lines.map(l => (
              <li key={l.product.id} className="flex items-center gap-3">
                <div className="relative w-14 h-14 shrink-0 rounded-xl bg-white overflow-hidden">
                  {l.product.image_url && <img src={assetUrl(l.product.image_url)} alt="" className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-medium leading-snug line-clamp-2">{l.product.title}</p>
                  <div className="stepper stepper--sm mt-1" role="group" aria-label={`Quantity of ${l.product.title}`}>
                    <button type="button" onClick={() => l.setQty(l.quantity - 1)} disabled={l.quantity <= 1} aria-label="Decrease quantity"><Icon name="minus" className="w-4 h-4" /></button>
                    <span className="type-num">{l.quantity}</span>
                    <button type="button" onClick={() => l.setQty(l.quantity + 1)} disabled={l.quantity >= l.product.stock_quantity} aria-label="Increase quantity"><Icon name="plus" className="w-4 h-4" /></button>
                  </div>
                </div>
                <p className="font-semibold type-num">{taka(l.product.price * l.quantity)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-5 pt-4 border-t border-line space-y-2 text-[15px] type-num">
            <div className="flex justify-between"><dt className="text-ink-2">Subtotal</dt><dd>{taka(subtotal)}</dd></div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-2">Delivery <span className="text-[13px] text-ink-3">({zoneLabel(zone)}{weight > 0 ? ` · ${formatWeight(weight)}` : ''})</span></dt>
              <dd>{rates === null ? '…' : delivery === null ? 'Not available' : taka(delivery)}</dd>
            </div>
            <div className="flex justify-between pt-2 border-t border-line text-[18px] font-bold"><dt>Total</dt><dd>{taka(total)}</dd></div>
          </dl>
          {advance > 0 ? (
            <div className="mt-4 grid grid-cols-2 gap-2 type-num">
              <div className="rounded-xl bg-brand text-white p-3">
                <p className="text-[13px] text-white/80">Pay now</p>
                <p className="text-[20px] font-bold">{taka(advance)}</p>
              </div>
              <div className="rounded-xl bg-white p-3">
                <p className="text-[13px] text-ink-2">On delivery</p>
                <p className="text-[20px] font-bold">{taka(total - advance)}</p>
              </div>
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-white p-3 text-[14px] text-ink-2">Nothing to pay now. Pay the full <strong className="text-ink type-num">{taka(total)}</strong> in cash on delivery.</p>
          )}

          {error && <p role="alert" className="mt-4 rounded-xl bg-white border border-danger/30 text-danger p-3 text-[14px]">{error}</p>}

          <button type="submit" disabled={submitting || noDelivery || rates === null} className="btn btn-primary w-full h-14 text-[16px] mt-5">
            {submitting ? 'Placing order…' : 'Place order'}
          </button>
        </aside>
      </form>

      {/* Mobile order bar: Place order stays in reach while filling the form */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-line px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgba(20,30,26,0.2)]">
        {error && <p role="alert" className="mb-2 text-danger text-[13px] leading-snug">{error}</p>}
        <div className="flex items-center gap-3">
          <div className="type-num leading-tight">
            <p className="text-[12px] text-ink-3">Total {taka(total)}</p>
            <p className="text-[15px] font-bold">{advance > 0 ? `Pay now ${taka(advance)}` : 'Cash on delivery'}</p>
          </div>
          <button type="submit" form="checkout-form" disabled={submitting || noDelivery || rates === null} className="btn btn-primary flex-1 h-12 text-[16px]">
            {submitting ? 'Placing order…' : 'Place order'}
          </button>
        </div>
      </div>
    </div>
  )
}
