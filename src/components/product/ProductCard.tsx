import { Link, useNavigate } from 'react-router-dom'
import type { Product } from '@/lib/types'
import { useCart } from '@/lib/context/CartContext'
import { PriceTag } from '@/components/ui/PriceTag'
import { assetUrl } from '@/lib/format'

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart()
  const navigate = useNavigate()
  const outOfStock = product.stock_quantity === 0
  const lowStock = !outOfStock && product.stock_quantity <= 10
  const img = assetUrl(product.image_url)
  const href = `/products/${product.slug}`

  return (
    <article className="group flex flex-col">
      <div className="relative">
      <Link to={href} className="relative block aspect-[4/5] rounded-2xl bg-mist overflow-hidden" tabIndex={-1} aria-hidden="true">
        {img && (
          <img
            src={img}
            alt=""
            loading="lazy"
            className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${outOfStock ? 'opacity-50 grayscale' : ''}`}
          />
        )}
        {product.is_trending && !outOfStock && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 pl-2 pr-2.5 py-1 rounded-full bg-white/90 backdrop-blur text-ink text-[12px] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-brass" />Trending
          </span>
        )}
        {outOfStock && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-ink text-white text-[12px] font-medium">Sold out</span>
        )}
      </Link>
      {!outOfStock && (
        <div className="absolute inset-x-1.5 bottom-1.5 min-[400px]:inset-x-2 min-[400px]:bottom-2 sm:inset-x-3 sm:bottom-3 grid grid-cols-1 min-[360px]:grid-cols-2 gap-1 min-[400px]:gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => addItem(product, 1)}
            className="h-8 min-[360px]:h-9 sm:h-10 rounded-full bg-white/95 backdrop-blur text-ink text-[12px] sm:text-[13px] font-semibold whitespace-nowrap shadow-[0_2px_10px_rgb(14_12_10/0.18)] hover:bg-white transition-colors cursor-pointer"
            aria-label={`Add ${product.title} to cart`}
          >
            Add to cart
          </button>
          <button
            type="button"
            onClick={() => navigate(`/checkout?buy=${encodeURIComponent(product.slug)}&qty=1`)}
            className="h-8 min-[360px]:h-9 sm:h-10 rounded-full bg-brand text-white text-[12px] sm:text-[13px] font-semibold whitespace-nowrap shadow-[0_2px_10px_rgb(14_12_10/0.25)] hover:bg-brand-deep transition-colors cursor-pointer"
            aria-label={`Buy ${product.title} now`}
          >
            Buy now
          </button>
        </div>
      )}
      </div>

      <div className="pt-3.5 flex-1 flex flex-col">
        {product.subcategory?.name || product.category?.name ? (
          <p className="text-[13px] text-ink-3">{product.subcategory?.name ?? product.category?.name}</p>
        ) : null}
        <h3 className="mt-0.5 text-[15px] font-medium leading-snug line-clamp-2">
          <Link to={href} className="hover:text-brand">{product.title}</Link>
        </h3>
        {lowStock && <p className="text-[13px] text-danger mt-1">Only {product.stock_quantity} left</p>}
        <div className="mt-auto pt-3">
          <PriceTag amount={product.price} />
        </div>
      </div>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="aspect-[4/5] rounded-2xl skeleton-shimmer" />
      <div className="pt-3 space-y-2">
        <div className="h-3 w-1/3 rounded skeleton-shimmer" />
        <div className="h-4 w-4/5 rounded skeleton-shimmer" />
        <div className="h-7 w-24 rounded skeleton-shimmer mt-3" />
      </div>
    </div>
  )
}

export function ProductGrid({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-10 ${className}`}>{children}</div>
}
