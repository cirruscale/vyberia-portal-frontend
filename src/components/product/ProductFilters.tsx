import { useState } from 'react'
import type { Category } from '@/lib/types'

export interface FilterState {
  category_id: string
  subcategory_id: string
  min_price: string
  max_price: string
}

const PRICE_BANDS: { label: string; min?: number; max?: number }[] = [
  { label: 'Under ৳5,000', max: 5000 },
  { label: '৳5,000 to ৳25,000', min: 5000, max: 25000 },
  { label: '৳25,000 to ৳1,00,000', min: 25000, max: 100000 },
  { label: 'Over ৳1,00,000', min: 100000 },
]

interface Props {
  tree: Category[]
  value: FilterState
  onChange: (patch: Partial<FilterState>) => void
}

export function ProductFilters({ tree, value, onChange }: Props) {
  const [min, setMin] = useState(value.min_price)
  const [max, setMax] = useState(value.max_price)

  const radio = (active: boolean) =>
    `w-full text-left px-3 py-2 rounded-lg text-[15px] cursor-pointer ${active ? 'bg-brand-soft text-brand font-semibold' : 'hover:bg-mist'}`

  const applyPrice = (e: React.FormEvent) => {
    e.preventDefault()
    onChange({ min_price: min, max_price: max })
  }

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="font-bold text-[16px] mb-2">Category</legend>
        <button className={radio(!value.category_id && !value.subcategory_id)} onClick={() => onChange({ category_id: '', subcategory_id: '' })}>
          All products
        </button>
        {tree.map(cat => {
          const catActive = value.category_id === cat.id
          const subActive = cat.subcategories?.some(s => s.id === value.subcategory_id)
          return (
            <div key={cat.id}>
              <button className={radio(catActive)} onClick={() => onChange({ category_id: cat.id, subcategory_id: '' })} aria-pressed={catActive}>
                {cat.name}
              </button>
              {(catActive || subActive) && !!cat.subcategories?.length && (
                <div className="ml-3 pl-2 border-l-2 border-brand-soft my-1">
                  {cat.subcategories.map(sub => (
                    <button
                      key={sub.id}
                      className={radio(value.subcategory_id === sub.id)}
                      aria-pressed={value.subcategory_id === sub.id}
                      onClick={() => onChange({ category_id: '', subcategory_id: sub.id })}
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </fieldset>

      <fieldset>
        <legend className="font-bold text-[16px] mb-2">Price</legend>
        {PRICE_BANDS.map(b => {
          const active = value.min_price === String(b.min ?? '') && value.max_price === String(b.max ?? '')
          return (
            <button
              key={b.label}
              className={radio(active)}
              aria-pressed={active}
              onClick={() => {
                const next = active ? { min_price: '', max_price: '' } : { min_price: String(b.min ?? ''), max_price: String(b.max ?? '') }
                setMin(next.min_price); setMax(next.max_price)
                onChange(next)
              }}
            >
              {b.label}
            </button>
          )
        })}
        <form onSubmit={applyPrice} className="mt-3 flex items-end gap-2">
          <label className="flex-1">
            <span className="text-[13px] text-ink-3">Min ৳</span>
            <input inputMode="numeric" value={min} onChange={e => setMin(e.target.value.replace(/\D/g, ''))} className="field h-10 mt-1" />
          </label>
          <label className="flex-1">
            <span className="text-[13px] text-ink-3">Max ৳</span>
            <input inputMode="numeric" value={max} onChange={e => setMax(e.target.value.replace(/\D/g, ''))} className="field h-10 mt-1" />
          </label>
          <button type="submit" className="btn btn-outline h-10 px-3 text-[14px]">Go</button>
        </form>
      </fieldset>
    </div>
  )
}
