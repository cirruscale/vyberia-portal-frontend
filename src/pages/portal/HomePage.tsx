import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ProductCard, ProductCardSkeleton, ProductGrid } from '@/components/product/ProductCard'
import { HomeHero } from '@/components/home/HomeHero'
import { HowOrderingWorks } from '@/components/home/HowOrderingWorks'
import { CategoryShelf } from '@/components/home/CategoryShelf'
import { products as productsApi } from '@/lib/api/products'
import { useCategoryTree } from '@/lib/hooks/useCategoryTree'
import type { Product } from '@/lib/types'

const PAGE_SIZE = 12

function SectionHead({ title, to, linkText }: { title: string; to: string; linkText: string }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-6">
      <h2 className="type-display text-[32px] md:text-[48px]">{title}</h2>
      <Link to={to} className="btn-ghost text-[15px] font-semibold shrink-0 pb-1">{linkText}</Link>
    </div>
  )
}

export default function HomePage() {
  const tree = useCategoryTree()
  const [trending, setTrending] = useState<Product[]>([])
  const [latest, setLatest] = useState<Product[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loadingTrending, setLoadingTrending] = useState(true)
  const [loadingLatest, setLoadingLatest] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)

  useEffect(() => {
    productsApi.trending(8)
      .then(r => setTrending(r.data ?? []))
      .finally(() => setLoadingTrending(false))
    productsApi.list({ page: 1, page_size: PAGE_SIZE, sort_by: 'newest' })
      .then(r => { setLatest(r.data?.items ?? []); setTotal(r.data?.total ?? 0) })
      .finally(() => setLoadingLatest(false))
  }, [])

  const loadMore = async () => {
    setLoadingMore(true)
    try {
      const r = await productsApi.list({ page: page + 1, page_size: PAGE_SIZE, sort_by: 'newest' })
      setLatest(prev => [...prev, ...(r.data?.items ?? [])])
      setPage(p => p + 1)
    } finally { setLoadingMore(false) }
  }

  const heroPicks = trending.slice(0, 4)
  const trendingRest = trending.length > 4 ? trending.slice(4, 8) : trending

  return (
    <div className="pb-4">
      {loadingTrending ? (
        <div className="shell pt-6"><div className="rounded-[28px] h-[560px] skeleton-shimmer" /></div>
      ) : (
        <HomeHero picks={heroPicks} />
      )}

      <HowOrderingWorks />

      <CategoryShelf tree={tree} />

      {(loadingTrending || trendingRest.length > 0) && (
        <section className="shell mt-16" aria-label="Trending">
          <SectionHead title="Also trending" to="/products?sort_by=trending" linkText="See all trending" />
          <ProductGrid>
            {loadingTrending
              ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : trendingRest.map(p => <ProductCard key={p.id} product={p} />)}
          </ProductGrid>
        </section>
      )}

      <section className="shell mt-16" aria-label="New in">
        <SectionHead title="New in" to="/products?sort_by=newest" linkText="See everything" />
        <ProductGrid>
          {loadingLatest
            ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : latest.map(p => <ProductCard key={p.id} product={p} />)}
        </ProductGrid>
        {latest.length < total && (
          <div className="mt-12 flex flex-col items-center gap-2">
            <p className="text-[14px] text-ink-3 type-num">Showing {latest.length} of {total}</p>
            <button onClick={loadMore} disabled={loadingMore} className="btn btn-outline min-w-[200px]">
              {loadingMore ? 'Loading…' : 'Show more products'}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
