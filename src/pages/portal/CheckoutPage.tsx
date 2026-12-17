import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useCart } from '@/lib/context/CartContext'
import { useAuth } from '@/lib/context/AuthContext'
import { orders, type CheckoutPayload } from '@/lib/api/orders'
import { products } from '@/lib/api/products'
import { Icon } from '@/components/ui/Icon'
import { assetUrl, taka, DELIVERY_FEE, ADVANCE_AMOUNT } from '@/lib/format'
import type { Product } from '@/lib/types'

type Line = { product: Product; quantity: number }

const WALLETS = [
  { id: 'bkash', name: 'bKash' },
  { id: 'nagad', name: 'Nagad' },
  { id: 'rocket', name: 'Rocket' },
]

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line p-5 sm:p-6" aria-labelledby={`step-${n}`}>
      <h2 id={`step-${n}`} className="flex items-center gap-3 font-bold text-[18px] mb-5">
        <span className="w-7 h-7 rounded-full bg-brand text-white text-[14px] grid place-items-center">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}

export default function CheckoutPage() {
  const { items: cartItems, syncToServer, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const buySlug = params.get('buy')
  const buyQty = Math.max(1, Number(params.get('qty') || 1))

  const [buyProduct, setBuyProduct] = useState<Product | null>(null)
  const [loadingBuy, setLoadingBuy] = useState(!!buySlug)
  const [form, setForm] = useState({
    full_name: '', phone: '', address_line1: '', address_line2: '',
    city: 'Dhaka', state: 'Dhaka', postal_code: '', country: 'Bangladesh',
  })
  const [wallet, setWallet] = useState('bkash')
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

  const lines: Line[] = buySlug
    ? (buyProduct ? [{ product: buyProduct, quantity: Math.min(buyQty, buyProduct.stock_quantity || 1) }] : [])
    : cartItems.map(i => ({ product: i.product, quantity: i.quantity }))
  const subtotal = lines.reduce((s, l) => s + l.product.price * l.quantity, 0)
  const total = subtotal + DELIVERY_FEE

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
    setError(''); setSubmitting(true)
    const payload: CheckoutPayload = {
      items: lines.map(l => ({ product_id: l.product.id, quantity: l.quantity })),
      shipping_address: form,
      payment_method: 'delivery_advance_cod',
      delivery_fee: DELIVERY_FEE,
      delivery_advance_amount: ADVANCE_AMOUNT,
      advance_payment_method: wallet,
      advance_transaction_id: trxId.trim() || undefined,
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

  const walletName = WALLETS.find(w => w.id === wallet)?.name

  return (
    <div className="shell pt-8">
      <h1 className="type-display text-[44px] md:text-[56px]">Checkout</h1>
      {!user && (
        <p className="text-ink-2 mt-2">
          No account needed. Already have one? <Link to="/login" className="text-brand font-semibold underline underline-offset-2">Sign in</Link>
        </p>
      )}

      <form onSubmit={submit} className="mt-8 grid lg:grid-cols-[1fr_400px] gap-8 items-start">
        <div className="space-y-5">
          <Step n={1} title="Where should we deliver?">
            <div className="grid sm:grid-cols-2 gap-4">
              <label><span className="field-label">Full name</span><input required autoComplete="name" value={form.full_name} onChange={set('full_name')} className="field" /></label>
              <label><span className="field-label">Mobile number</span><input required type="tel" autoComplete="tel" inputMode="tel" placeholder="01XXXXXXXXX" value={form.phone} onChange={set('phone')} className="field" /><span className="field-hint block">We call this number before delivery.</span></label>
              <label className="sm:col-span-2"><span className="field-label">Address</span><input required autoComplete="address-line1" placeholder="House, road, area" value={form.address_line1} onChange={set('address_line1')} className="field" /></label>
              <label className="sm:col-span-2"><span className="field-label">Flat, floor or landmark <span className="font-normal text-ink-3">(optional)</span></span><input autoComplete="address-line2" value={form.address_line2} onChange={set('address_line2')} className="field" /></label>
              <label><span className="field-label">City</span><input required autoComplete="address-level2" value={form.city} onChange={set('city')} className="field" /></label>
              <label><span className="field-label">Postcode <span className="font-normal text-ink-3">(optional)</span></span><input inputMode="numeric" autoComplete="postal-code" placeholder="1207" value={form.postal_code} onChange={set('postal_code')} className="field" /></label>
            </div>
          </Step>

          <Step n={2} title={`Send the ${taka(ADVANCE_AMOUNT)} advance`}>
            <p className="text-ink-2 -mt-2 mb-4">Pick the wallet you'll pay from. The rest is paid in cash when your order arrives.</p>
            <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Wallet">
              {WALLETS.map(w => (
                <label key={w.id} className={`relative h-14 rounded-xl border-[1.5px] grid place-items-center font-semibold cursor-pointer transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand has-[:focus-visible]:ring-offset-2 ${wallet === w.id ? 'border-brand bg-brand-soft text-brand' : 'border-line hover:border-ink-3'}`}>
                  <input type="radio" name="wallet" value={w.id} checked={wallet === w.id} onChange={() => setWallet(w.id)} className="sr-only" />
                  {w.name}
                  {wallet === w.id && <Icon name="check" className="w-4 h-4 absolute top-1.5 right-1.5" strokeWidth={2.5} />}
                </label>
              ))}
            </div>
            <label className="block mt-5">
              <span className="field-label">{walletName} transaction ID <span className="font-normal text-ink-3">(optional)</span></span>
              <input value={trxId} onChange={e => setTrxId(e.target.value)} placeholder="e.g. 9FX7K2LQ1M" className="field" />
              <span className="field-hint block">{user ? "Don't have it yet? Place the order now and add it from the order page later." : "Don't have it yet? You can still place the order."}</span>
            </label>
          </Step>

          <Step n={3} title="Anything we should know?">
            <label className="block">
              <span className="sr-only">Delivery note</span>
              <textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Best time to call, gate code, landmark… (optional)" className="field" />
            </label>
          </Step>
        </div>

        <aside className="lg:sticky lg:top-[140px] rounded-2xl bg-mist p-6">
          <h2 className="font-bold text-[18px]">Your order</h2>
          <ul className="mt-4 space-y-3">
            {lines.map(l => (
              <li key={l.product.id} className="flex items-center gap-3">
                <div className="relative w-14 h-14 shrink-0 rounded-xl bg-white overflow-hidden">
                  {l.product.image_url && <img src={assetUrl(l.product.image_url)} alt="" className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-medium leading-snug line-clamp-2">{l.product.title}</p>
                  <p className="text-[13px] text-ink-3 type-num">Qty {l.quantity}</p>
                </div>
                <p className="font-semibold type-num">{taka(l.product.price * l.quantity)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-5 pt-4 border-t border-line space-y-2 text-[15px] type-num">
            <div className="flex justify-between"><dt className="text-ink-2">Subtotal</dt><dd>{taka(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-2">Delivery</dt><dd>{taka(DELIVERY_FEE)}</dd></div>
            <div className="flex justify-between pt-2 border-t border-line text-[18px] font-bold"><dt>Total</dt><dd>{taka(total)}</dd></div>
          </dl>
          <div className="mt-4 grid grid-cols-2 gap-2 type-num">
            <div className="rounded-xl bg-brand text-white p-3">
              <p className="text-[13px] text-white/80">Pay now</p>
              <p className="text-[20px] font-bold">{taka(ADVANCE_AMOUNT)}</p>
            </div>
            <div className="rounded-xl bg-white p-3">
              <p className="text-[13px] text-ink-2">On delivery</p>
              <p className="text-[20px] font-bold">{taka(total - ADVANCE_AMOUNT)}</p>
            </div>
          </div>

          {error && <p role="alert" className="mt-4 rounded-xl bg-white border border-danger/30 text-danger p-3 text-[14px]">{error}</p>}

          <button type="submit" disabled={submitting} className="btn btn-primary w-full h-14 text-[16px] mt-5">
            {submitting ? 'Placing order…' : 'Place order'}
          </button>
        </aside>
      </form>
    </div>
  )
}
