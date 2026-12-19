import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '@/lib/context/CartContext'
import { Icon } from '@/components/ui/Icon'
import { assetUrl, taka } from '@/lib/format'

export function CartDrawer() {
  const { items, cartTotal, cartCount, updateItem, removeItem, drawerOpen, closeDrawer } = useCart()
  const navigate = useNavigate()
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!drawerOpen) return
    document.body.style.overflow = 'hidden'
    panelRef.current?.focus()
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') closeDrawer() }
    document.addEventListener('keydown', esc)
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', esc) }
  }, [drawerOpen, closeDrawer])

  if (!drawerOpen) return null

  const go = (to: string) => { closeDrawer(); navigate(to) }

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Your cart">
      <div className="absolute inset-0 bg-ink/40 animate-fade-in" onClick={closeDrawer} />
      <div ref={panelRef} tabIndex={-1} className="absolute inset-y-0 right-0 w-full max-w-[440px] bg-white flex flex-col animate-drawer-in outline-none">
        <div className="flex items-center justify-between px-5 h-16 border-b border-line shrink-0">
          <h2 className="text-[18px] font-bold">
            Your cart <span className="text-ink-3 font-medium type-num">({cartCount})</span>
          </h2>
          <button onClick={closeDrawer} className="p-2 -mr-2 rounded-lg hover:bg-mist cursor-pointer" aria-label="Close cart">
            <Icon name="close" className="w-6 h-6" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 grid place-items-center px-8 text-center">
            <div>
              <div className="w-16 h-16 rounded-2xl bg-mist grid place-items-center mx-auto mb-5">
                <Icon name="bag" className="w-8 h-8 text-ink-3" />
              </div>
              <p className="text-[18px] font-semibold mb-1">Your cart is empty</p>
              <p className="text-ink-3 mb-6">Add something from the shop and it shows up here.</p>
              <button onClick={() => go('/products')} className="btn btn-primary">Browse products</button>
            </div>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto divide-y divide-line px-5">
              {items.map(item => (
                <li key={item.product_id} className="flex gap-4 py-4">
                  <Link to={`/products/${item.product.slug}`} onClick={closeDrawer} className="w-20 h-20 shrink-0 rounded-xl bg-mist overflow-hidden">
                    {item.product.image_url && <img src={assetUrl(item.product.image_url)} alt="" className="w-full h-full object-cover" />}
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link to={`/products/${item.product.slug}`} onClick={closeDrawer} className="block font-medium leading-snug line-clamp-2 hover:text-brand">
                      {item.product.title}
                    </Link>
                    <p className="text-[14px] text-ink-3 mt-0.5 type-num">{taka(item.product.price)} each</p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="stepper stepper--sm">
                        <button onClick={() => updateItem(item.product_id, item.quantity - 1)} aria-label="Decrease quantity"><Icon name="minus" className="w-4 h-4" /></button>
                        <span aria-live="polite">{item.quantity}</span>
                        <button
                          onClick={() => updateItem(item.product_id, item.quantity + 1)}
                          disabled={item.quantity >= item.product.stock_quantity}
                          aria-label="Increase quantity"
                        ><Icon name="plus" className="w-4 h-4" /></button>
                      </div>
                      <button onClick={() => removeItem(item.product_id)} className="p-2 rounded-lg text-ink-3 hover:text-danger hover:bg-mist cursor-pointer" aria-label={`Remove ${item.product.title}`}>
                        <Icon name="trash" className="w-[18px] h-[18px]" />
                      </button>
                    </div>
                  </div>
                  <p className="font-bold type-num whitespace-nowrap">{taka(item.product.price * item.quantity)}</p>
                </li>
              ))}
            </ul>

            <div className="border-t border-line p-5 space-y-3 shrink-0 bg-white">
              <div className="flex items-baseline justify-between">
                <span className="text-ink-2">Subtotal</span>
                <span className="text-[22px] font-bold type-num">{taka(cartTotal)}</span>
              </div>
              <p className="text-[13px] text-ink-3">Delivery is added at checkout, by weight and area. Some items need a small bKash payment to confirm; the rest is cash on delivery.</p>
              <button onClick={() => go('/checkout')} className="btn btn-primary w-full">Checkout</button>
              <button onClick={() => go('/cart')} className="btn btn-ghost w-full">View full cart</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
