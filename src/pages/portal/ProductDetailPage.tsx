import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { products } from '@/lib/api/products'
import { useCart } from '@/lib/context/CartContext'
import { ProductCard, ProductGrid } from '@/components/product/ProductCard'
import { PriceTag } from '@/components/ui/PriceTag'
import { Icon } from '@/components/ui/Icon'
import { assetUrl, taka, orderAdvance } from '@/lib/format'
import { deliveryCharge, formatWeight } from '@/lib/delivery'
import { useDeliveryRates } from '@/lib/hooks/useDeliveryRates'
import type { Product } from '@/lib/types'

export default function ProductDetailPage() {
  const rates = useDeliveryRates()
  const { identifier } = useParams<{ identifier: string }>()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [related, setRelated] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [activeImg, setActiveImg] = useState(0)

  useEffect(() => {
    if (!identifier) return
    setLoading(true); setQty(1); setActiveImg(0); setRelated([])
    products.get(identifier)
      .then(r => {
        const p = r.data ?? null
        setProduct(p)
        if (p?.category_id) {
          products.list({ category_id: p.category_id, page_size: 5 })
            .then(rr => setRelated((rr.data?.items ?? []).filter(x => x.id !== p.id).slice(0, 4)))
        }
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false))
  }, [identifier])

  if (loading) return (
    <div className="shell pt-8 grid lg:grid-cols-2 gap-10" aria-busy="true">
      <div className="aspect-square rounded-3xl skeleton-shimmer" />
      <div className="space-y-4 pt-4">
        <div className="h-4 w-40 rounded skeleton-shimmer" />
        <div className="h-14 w-4/5 rounded skeleton-shimmer" />
        <div className="h-12 w-40 rounded skeleton-shimmer" />
        <div className="h-28 rounded skeleton-shimmer" />
      </div>
    </div>
  )

  if (!product) return (
    <div className="shell py-24 text-center">
      <p className="type-display text-[40px]">We couldn't find that product</p>
      <p className="text-ink-2 mt-2">It may have been removed or the link is wrong.</p>
      <Link to="/products" className="btn btn-primary mt-6">Browse all products</Link>
    </div>
  )

  const images = product.images?.length ? product.images : product.image_url ? [product.image_url] : []
  const out = product.stock_quantity === 0
  const low = !out && product.stock_quantity <= 10
  const subtotal = product.price * qty
  // Shown for inside Dhaka; checkout charges by the area the shopper picks.
  const weight = (product.weight_grams ?? 0) * qty
  const inside = rates ? deliveryCharge(rates, 'inside_dhaka', weight) : null
  const outside = rates ? deliveryCharge(rates, 'outside_dhaka', weight) : null
  const total = subtotal + (inside ?? 0)
  const advance = orderAdvance([product], inside ?? 0, total)
  const due = total - advance

  const buyNow = () => navigate(`/checkout?buy=${encodeURIComponent(product.slug)}&qty=${qty}`)

  return (
    <>
      <div className="shell pt-6 pb-28 lg:pb-0">
        <nav aria-label="Breadcrumb" className="text-[14px] text-ink-3 mb-6">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link to="/" className="hover:text-brand">Home</Link></li>
            {product.category && (<><li aria-hidden="true">/</li><li><Link to={`/products?category_id=${product.category_id}`} className="hover:text-brand">{product.category.name}</Link></li></>)}
            {product.subcategory && (<><li aria-hidden="true">/</li><li><Link to={`/products?subcategory_id=${product.subcategory_id}`} className="hover:text-brand">{product.subcategory.name}</Link></li></>)}
          </ol>
        </nav>

        <div className="grid lg:grid-cols-[1.1fr_1fr] gap-8 lg:gap-14 items-start">
          {/* Gallery */}
          <div className="lg:sticky lg:top-[140px]">
            <div className="relative aspect-square rounded-3xl bg-mist overflow-hidden">
              {images[activeImg] && <img src={assetUrl(images[activeImg])} alt={product.title} className="absolute inset-0 w-full h-full object-cover" />}
              {product.is_trending && <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 pl-2.5 pr-3 py-1 rounded-full bg-white/90 backdrop-blur text-ink text-[13px] font-medium"><span className="w-1.5 h-1.5 rounded-full bg-brass" />Trending</span>}
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 mt-3 overflow-x-auto no-scrollbar">
                {images.map((img, i) => (
                  <button
                    key={img}
                    onClick={() => setActiveImg(i)}
                    aria-label={`Show image ${i + 1}`}
                    aria-pressed={i === activeImg}
                    className={`w-20 h-20 shrink-0 rounded-xl overflow-hidden bg-mist cursor-pointer ${i === activeImg ? 'ring-2 ring-brand ring-offset-2' : 'opacity-70 hover:opacity-100'}`}
                  >
                    <img src={assetUrl(img)} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Buy box */}
          <div>
            <h1 className="type-display text-[40px] sm:text-[52px] text-balance">{product.title}</h1>
            <p className="text-[14px] text-ink-3 mt-3">Item code {product.sku}</p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <PriceTag amount={product.price} size="lg" />
              <p className={`flex items-center gap-1.5 font-medium ${out ? 'text-danger' : low ? 'text-danger' : 'text-leaf'}`}>
                <span className="w-2 h-2 rounded-full bg-current" aria-hidden="true" />
                {out ? 'Sold out' : low ? `Only ${product.stock_quantity} left` : 'In stock'}
              </p>
            </div>

            {product.description && <p className="mt-6 text-[16px] text-ink-2 leading-relaxed max-w-[60ch]">{product.description}</p>}

            {!out && (
              <div className="mt-8 flex items-center gap-4">
                <span className="font-semibold" id="qty-label">Quantity</span>
                <div className="stepper" role="group" aria-labelledby="qty-label">
                  <button onClick={() => setQty(q => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity"><Icon name="minus" className="w-4 h-4" /></button>
                  <span aria-live="polite">{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock_quantity, q + 1))} disabled={qty >= product.stock_quantity} aria-label="Increase quantity"><Icon name="plus" className="w-4 h-4" /></button>
                </div>
              </div>
            )}

            <div className="mt-6 hidden lg:grid grid-cols-2 gap-3">
              <button onClick={() => addItem(product, qty)} disabled={out} className="btn btn-primary h-14 text-[16px]">
                <Icon name="bag" className="w-5 h-5" />{out ? 'Sold out' : 'Add to cart'}
              </button>
              <button onClick={buyNow} disabled={out} className="btn btn-outline h-14 text-[16px]">Buy now</button>
            </div>
            {!out && <p className="hidden lg:block mt-3 text-[14px] text-ink-3">Buy now skips the cart. No account needed.</p>}

            {/* Payment breakdown */}
            {!out && (
              <section className="mt-8 rounded-2xl border border-line p-5" aria-labelledby="pay-heading">
                <h2 id="pay-heading" className="font-bold text-[17px]">What you pay{qty > 1 ? ` for ${qty}` : ''}</h2>
                <dl className="mt-3 space-y-2 text-[15px] type-num">
                  <div className="flex justify-between"><dt className="text-ink-2">Item{qty > 1 ? 's' : ''}</dt><dd>{taka(subtotal)}</dd></div>
                  <div className="flex justify-between"><dt className="text-ink-2">Delivery inside Dhaka{weight > 0 ? <span className="text-[13px] text-ink-3"> · {formatWeight(weight)}</span> : null}</dt><dd>{inside === null ? '…' : taka(inside)}</dd></div>
                  <div className="flex justify-between pt-2 border-t border-line font-semibold"><dt>Total</dt><dd>{taka(total)}</dd></div>
                </dl>
                {outside !== null && <p className="mt-2 text-[13px] text-ink-3 type-num">Outside Dhaka, delivery is {taka(outside)}. Choose your area at checkout.</p>}
                {advance > 0 ? (
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-brand-soft p-3">
                      <p className="text-[13px] text-brand">Now, by bKash</p>
                      <p className="text-[20px] font-bold text-brand type-num">{taka(advance)}</p>
                    </div>
                    <div className="rounded-xl bg-mist p-3">
                      <p className="text-[13px] text-ink-2">In cash, on delivery</p>
                      <p className="text-[20px] font-bold type-num">{taka(due)}</p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 rounded-xl bg-mist p-3 text-[14px] text-ink-2">Nothing to pay now. Pay the full <strong className="text-ink type-num">{taka(total)}</strong> in cash on delivery.</p>
                )}
              </section>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-20" aria-labelledby="related-heading">
            <h2 id="related-heading" className="type-display text-[32px] md:text-[48px] mb-6">More in {product.category?.name ?? 'this category'}</h2>
            <ProductGrid>{related.map(p => <ProductCard key={p.id} product={p} />)}</ProductGrid>
          </section>
        )}
      </div>

      {/* Mobile buy bar */}
      {!out && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-line p-3 flex gap-2 shadow-[0_-8px_24px_-12px_rgba(20,30,26,0.2)]">
          <button onClick={() => addItem(product, qty)} className="btn btn-outline flex-1 h-12">Add to cart</button>
          <button onClick={buyNow} className="btn btn-primary flex-1 h-12">Buy now</button>
        </div>
      )}
    </>
  )
}
