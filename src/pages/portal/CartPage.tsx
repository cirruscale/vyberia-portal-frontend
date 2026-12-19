import { Link } from 'react-router-dom'
import { useCart } from '@/lib/context/CartContext'
import { Icon } from '@/components/ui/Icon'
import { assetUrl, taka, orderAdvance } from '@/lib/format'
import { deliveryCharge, totalWeight } from '@/lib/delivery'
import { useDeliveryRates } from '@/lib/hooks/useDeliveryRates'

export default function CartPage() {
  const { items, cartTotal, cartCount, updateItem, removeItem } = useCart()
  const rates = useDeliveryRates()

  if (items.length === 0) return (
    <div className="shell py-24 text-center">
      <div className="w-20 h-20 rounded-3xl bg-mist grid place-items-center mx-auto mb-6">
        <Icon name="bag" className="w-10 h-10 text-ink-3" />
      </div>
      <h1 className="type-display text-[44px]">Your cart is empty</h1>
      <p className="text-ink-2 mt-2">Add something from the shop and it will wait for you here.</p>
      <Link to="/products" className="btn btn-primary mt-8">Browse products</Link>
    </div>
  )

  const weight = totalWeight(items)
  const inside = rates ? deliveryCharge(rates, 'inside_dhaka', weight) : null
  const outside = rates ? deliveryCharge(rates, 'outside_dhaka', weight) : null
  const total = cartTotal + (inside ?? 0)
  const advance = orderAdvance(items.map(i => i.product), inside ?? 0, total)

  return (
    <div className="shell pt-8">
      <h1 className="type-display text-[44px] md:text-[56px]">Your cart</h1>
      <p className="text-ink-3 mt-1 type-num">{cartCount} item{cartCount === 1 ? '' : 's'}</p>

      <div className="mt-8 grid lg:grid-cols-[1fr_380px] gap-10 items-start">
        <ul className="divide-y divide-line border-y border-line">
          {items.map(item => (
            <li key={item.product_id} className="flex gap-4 sm:gap-6 py-5">
              <Link to={`/products/${item.product.slug}`} className="w-24 h-24 sm:w-32 sm:h-32 shrink-0 rounded-2xl bg-mist overflow-hidden">
                {item.product.image_url && <img src={assetUrl(item.product.image_url)} alt="" className="w-full h-full object-cover" />}
              </Link>
              <div className="flex-1 min-w-0 flex flex-col">
                <div className="flex justify-between gap-4">
                  <div className="min-w-0">
                    <Link to={`/products/${item.product.slug}`} className="font-semibold text-[16px] leading-snug hover:text-brand line-clamp-2">{item.product.title}</Link>
                    <p className="text-[14px] text-ink-3 mt-0.5 type-num">{taka(item.product.price)} each</p>
                  </div>
                  <p className="font-bold text-[17px] type-num whitespace-nowrap">{taka(item.product.price * item.quantity)}</p>
                </div>
                <div className="mt-auto pt-3 flex items-center gap-4">
                  <div className="stepper stepper--sm" role="group" aria-label={`Quantity of ${item.product.title}`}>
                    <button onClick={() => updateItem(item.product_id, item.quantity - 1)} aria-label="Decrease quantity"><Icon name="minus" className="w-4 h-4" /></button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateItem(item.product_id, item.quantity + 1)} disabled={item.quantity >= item.product.stock_quantity} aria-label="Increase quantity"><Icon name="plus" className="w-4 h-4" /></button>
                  </div>
                  <button onClick={() => removeItem(item.product_id)} className="text-[14px] text-ink-3 hover:text-danger underline underline-offset-2 cursor-pointer">Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="lg:sticky lg:top-[140px] rounded-2xl bg-mist p-6">
          <h2 className="font-bold text-[18px]">Order summary</h2>
          <dl className="mt-4 space-y-2.5 text-[15px] type-num">
            <div className="flex justify-between"><dt className="text-ink-2">Subtotal</dt><dd>{taka(cartTotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-2">Delivery inside Dhaka</dt><dd>{inside === null ? '…' : taka(inside)}</dd></div>
            <div className="flex justify-between pt-3 border-t border-line text-[18px] font-bold"><dt>Total</dt><dd>{taka(total)}</dd></div>
          </dl>
          {outside !== null && <p className="mt-2 text-[13px] text-ink-3 type-num">Outside Dhaka, delivery is {taka(outside)}. Choose your area at checkout.</p>}
          <div className="mt-4 rounded-xl bg-white p-3 text-[14px] text-ink-2 leading-relaxed type-num">
            {advance > 0
              ? <>You pay <strong className="text-brand">{taka(advance)}</strong> now to confirm, and <strong className="text-ink">{taka(total - advance)}</strong> in cash when it arrives.</>
              : <>Nothing to pay now. You pay <strong className="text-ink">{taka(total)}</strong> in cash when it arrives.</>}
          </div>
          <Link to="/checkout" className="btn btn-primary w-full mt-5 h-14 text-[16px]">Checkout</Link>
          <Link to="/products" className="btn btn-ghost w-full mt-2">Keep shopping</Link>
        </aside>
      </div>
    </div>
  )
}
