import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Product } from '@/lib/types'
import { useCart } from '@/lib/context/CartContext'
import { PriceTag } from '@/components/ui/PriceTag'
import { assetUrl } from '@/lib/format'

// Lead slab: the most-wanted products, switchable by the shopper.
export function HomeHero({ picks }: { picks: Product[] }) {
  const [idx, setIdx] = useState(0)
  const { addItem } = useCart()
  const p = picks[idx]
  if (!p) return null
  const out = p.stock_quantity === 0

  return (
    <section className="shell pt-6" aria-label="Most wanted this week">
      <div className="rounded-[28px] hero-onyx text-white overflow-hidden grid lg:grid-cols-[1.05fr_1fr]">
        <div className="hero-copy relative p-6 sm:p-12 lg:p-16 flex flex-col">
          <p className="text-brass text-[14px] sm:text-[15px] font-medium">Most wanted on Vyberia this week</p>

          <h1 key={p.id} className="type-display text-[34px] sm:text-[62px] lg:text-[76px] mt-3 sm:mt-5 max-w-[14ch] sm:max-w-[11ch] text-balance animate-fade-in">
            {p.title}
          </h1>
          <p className="mt-3 sm:mt-5 text-white/80 text-[15px] sm:text-[16px] leading-relaxed max-w-[46ch] line-clamp-2 sm:line-clamp-3">{p.description}</p>

          <div key={`tag-${p.id}`} className="mt-5 sm:mt-8 animate-hero-tag">
            <PriceTag amount={p.price} size="xl" on="brand" />
          </div>

          <div className="mt-5 sm:mt-8 grid grid-cols-2 sm:flex sm:flex-wrap gap-3">
            <button onClick={() => addItem(p, 1)} disabled={out} className="btn btn-light">
              {out ? 'Sold out' : 'Add to cart'}
            </button>
            <Link to={`/products/${p.slug}`} className="btn border-[1.5px] border-white/40 text-white hover:bg-white/10">
              See details
            </Link>
          </div>

          {picks.length > 1 && (
            <div className="mt-auto pt-6 sm:pt-8 flex gap-2" role="tablist" aria-label="Featured products">
              {picks.map((pick, i) => (
                <button
                  key={pick.id}
                  role="tab"
                  aria-selected={i === idx}
                  aria-label={pick.title}
                  onClick={() => setIdx(i)}
                  className={`w-14 h-14 rounded-xl overflow-hidden bg-white/10 cursor-pointer transition-all ${i === idx ? 'ring-2 ring-brass ring-offset-2 ring-offset-[#1E1A15]' : 'opacity-60 hover:opacity-100'}`}
                >
                  {pick.image_url && <img src={assetUrl(pick.image_url)} alt="" className="w-full h-full object-cover" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <Link to={`/products/${p.slug}`} className="order-first lg:order-none relative block aspect-[4/3] sm:aspect-auto sm:min-h-[340px] lg:min-h-[600px] m-3 mb-0 lg:m-4 lg:ml-0 rounded-[20px] overflow-hidden bg-brand-deep" tabIndex={-1} aria-hidden="true">
          {p.image_url && <img key={p.id} src={assetUrl(p.image_url)} alt="" className="absolute inset-0 w-full h-full object-cover animate-hero-img" />}
          {picks.length > 1 && (
            <span className="absolute bottom-4 right-4 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur text-ink text-[13px] font-medium type-num">
              {idx + 1} of {picks.length}
            </span>
          )}
        </Link>
      </div>
    </section>
  )
}
