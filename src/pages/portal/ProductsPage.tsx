import { useEffect, useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProductCard, ProductCardSkeleton, ProductGrid } from '@/components/product/ProductCard'
import { ProductFilters, type FilterState } from '@/components/product/ProductFilters'
import { Pagination } from '@/components/ui/Pagination'
import { Icon } from '@/components/ui/Icon'
import { products, type ProductFilters as ApiFilters } from '@/lib/api/products'
import { useCategoryTree } from '@/lib/hooks/useCategoryTree'
import { taka } from '@/lib/format'
import type { Product } from '@/lib/types'

const SORTS: { value: NonNullable<ApiFilters['sort_by']>; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'trending', label: 'Trending' },
  { value: 'price_asc', label: 'Price, low to high' },
  { value: 'price_desc', label: 'Price, high to low' },
]

export default function ProductsPage() {
  const [params, setParams] = useSearchParams()
  const tree = useCategoryTree()
  const [items, setItems] = useState<Product[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const page = Number(params.get('page') || 1)
  const search = params.get('search') || ''
  const sort_by = (params.get('sort_by') || 'newest') as ApiFilters['sort_by']
  const filters: FilterState = {
    category_id: params.get('category_id') || '',
    subcategory_id: params.get('subcategory_id') || '',
    min_price: params.get('min_price') || '',
    max_price: params.get('max_price') || '',
  }
  const key = params.toString()

  useEffect(() => {
    setLoading(true)
    const q: ApiFilters = { page, page_size: 20, sort_by }
    if (filters.category_id) q.category_id = filters.category_id
    if (filters.subcategory_id) q.subcategory_id = filters.subcategory_id
    if (filters.min_price) q.min_price = Number(filters.min_price)
    if (filters.max_price) q.max_price = Number(filters.max_price)
    if (search) q.search = search
    products.list(q)
      .then(r => { setItems(r.data?.items ?? []); setTotal(r.data?.total ?? 0); setTotalPages(r.data?.total_pages ?? 1) })
      .catch(() => { setItems([]); setTotal(0) })
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const update = (patch: Record<string, string>) => {
    const p = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => { if (v) p.set(k, v); else p.delete(k) })
    if (!('page' in patch)) p.delete('page')
    setParams(p)
    setFiltersOpen(false)
  }

  const { heading, chips } = useMemo(() => {
    const cat = tree.find(c => c.id === filters.category_id)
    const sub = tree.flatMap(c => c.subcategories ?? []).find(s => s.id === filters.subcategory_id)
    const chips: { label: string; clear: Record<string, string> }[] = []
    if (search) chips.push({ label: `“${search}”`, clear: { search: '' } })
    if (cat) chips.push({ label: cat.name, clear: { category_id: '' } })
    if (sub) chips.push({ label: sub.name, clear: { subcategory_id: '' } })
    if (filters.min_price || filters.max_price) {
      const lo = filters.min_price ? taka(Number(filters.min_price)) : ''
      const hi = filters.max_price ? taka(Number(filters.max_price)) : ''
      chips.push({ label: lo && hi ? `${lo} to ${hi}` : lo ? `Over ${lo}` : `Under ${hi}`, clear: { min_price: '', max_price: '' } })
    }
    const heading = search ? `Results for “${search}”` : sub?.name ?? cat?.name ?? (sort_by === 'trending' ? 'Trending this week' : 'All products')
    return { heading, chips }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tree, key])

  return (
    <div className="shell pt-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-line">
        <div>
          <h1 className="type-display text-[40px] md:text-[56px]">{heading}</h1>
          <p className="text-ink-3 mt-2 type-num" aria-live="polite">
            {loading ? 'Loading products…' : `${total} product${total === 1 ? '' : 's'}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setFiltersOpen(true)} className="lg:hidden btn btn-outline h-11">
            <Icon name="filter" className="w-[18px] h-[18px]" />Filters
          </button>
          <label className="relative">
            <span className="sr-only">Sort by</span>
            <select
              value={sort_by}
              onChange={e => update({ sort_by: e.target.value })}
              className="field h-11 pr-10 appearance-none cursor-pointer font-medium"
            >
              {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
            <Icon name="chevronDown" className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-ink-3" />
          </label>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-4">
          {chips.map(c => (
            <button
              key={c.label}
              onClick={() => update(c.clear)}
              className="inline-flex items-center gap-1.5 h-8 pl-3 pr-2 rounded-full bg-brand-soft text-brand text-[14px] font-medium hover:bg-brand hover:text-white cursor-pointer"
              aria-label={`Remove filter ${c.label}`}
            >
              {c.label}<Icon name="close" className="w-4 h-4" />
            </button>
          ))}
          <button
            onClick={() => update({ search: '', category_id: '', subcategory_id: '', min_price: '', max_price: '' })}
            className="text-[14px] text-ink-3 hover:text-ink underline underline-offset-2 cursor-pointer ml-1"
          >
            Clear all
          </button>
        </div>
      )}

      <div className="grid lg:grid-cols-[240px_1fr] gap-10 pt-6">
        <aside className="hidden lg:block">
          <div className="sticky top-[140px]">
            <ProductFilters key={key} tree={tree} value={filters} onChange={update} />
          </div>
        </aside>

        <div>
          <h2 className="sr-only">Products</h2>
          {loading ? (
            <ProductGrid className="xl:grid-cols-3 2xl:grid-cols-4">{Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)}</ProductGrid>
          ) : items.length > 0 ? (
            <>
              <ProductGrid className="xl:grid-cols-3 2xl:grid-cols-4">{items.map(p => <ProductCard key={p.id} product={p} />)}</ProductGrid>
              <Pagination page={page} totalPages={totalPages} onChange={p => update({ page: String(p) })} />
            </>
          ) : (
            <div className="rounded-2xl bg-mist py-20 px-6 text-center">
              <Icon name="search" className="w-10 h-10 mx-auto text-ink-3" />
              <p className="text-[20px] font-bold mt-4">Nothing matches these filters</p>
              <p className="text-ink-2 mt-1">Remove a filter or try a shorter search word.</p>
              <button onClick={() => update({ search: '', category_id: '', subcategory_id: '', min_price: '', max_price: '' })} className="btn btn-primary mt-6">
                Show all products
              </button>
            </div>
          )}
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-ink/40 animate-fade-in" onClick={() => setFiltersOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[86%] max-w-[360px] bg-white flex flex-col animate-drawer-in-left">
            <div className="flex items-center justify-between px-5 h-16 border-b border-line">
              <h2 className="text-[18px] font-bold">Filters</h2>
              <button onClick={() => setFiltersOpen(false)} className="p-2 -mr-2 rounded-lg hover:bg-mist cursor-pointer" aria-label="Close filters">
                <Icon name="close" className="w-6 h-6" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <ProductFilters key={key} tree={tree} value={filters} onChange={update} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
