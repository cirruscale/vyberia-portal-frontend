import { Link } from 'react-router-dom'
import { useCategoryTree } from '@/lib/hooks/useCategoryTree'
import { Icon } from '@/components/ui/Icon'

export default function CategoriesPage() {
  const tree = useCategoryTree()

  return (
    <div className="shell py-6">
      <h1 className="type-display text-[28px] mb-5">Categories</h1>

      <Link to="/products" className="flex items-center justify-between px-4 py-3.5 mb-2 rounded-xl bg-mist text-[16px] font-medium">
        All products <Icon name="chevronRight" className="w-4 h-4 text-ink-3" />
      </Link>
      <Link to="/products?sort_by=trending" className="flex items-center justify-between px-4 py-3.5 mb-6 rounded-xl bg-mist text-[16px] font-medium">
        Trending this week <Icon name="chevronRight" className="w-4 h-4 text-ink-3" />
      </Link>

      <div className="space-y-6">
        {tree.map(cat => (
          <section key={cat.id}>
            <Link to={`/products?category_id=${cat.id}`} className="flex items-center justify-between mb-2">
              <h2 className="text-[17px] font-semibold">{cat.name}</h2>
              <span className="text-[13px] text-ink-3 flex items-center gap-1">See all <Icon name="chevronRight" className="w-3.5 h-3.5" /></span>
            </Link>
            {!!cat.subcategories?.length && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {cat.subcategories.map(sub => (
                  <Link key={sub.id} to={`/products?subcategory_id=${sub.id}`} className="px-3 py-3 rounded-xl border border-line text-[14px] hover:border-brand">
                    {sub.name}
                  </Link>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
