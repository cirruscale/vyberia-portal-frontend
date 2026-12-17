import { Link } from 'react-router-dom'
import type { Category } from '@/lib/types'
import { assetUrl } from '@/lib/format'

// Portrait tiles: the photograph carries the category, the name sits on it.
export function CategoryShelf({ tree }: { tree: Category[] }) {
  if (!tree.length) return null
  return (
    <section className="shell mt-20" aria-labelledby="cat-heading">
      <h2 id="cat-heading" className="type-display text-[32px] md:text-[48px]">Shop by category</h2>
      <div className="mt-7 grid grid-flow-col auto-cols-[64%] sm:auto-cols-[40%] lg:grid-flow-row lg:grid-cols-5 gap-4 overflow-x-auto no-scrollbar snap-x -mx-5 px-5 md:mx-0 md:px-0">
        {tree.map(cat => (
          <div key={cat.id} className="snap-start flex flex-col">
            <Link to={`/products?category_id=${cat.id}`} className="group relative block aspect-[3/4] rounded-2xl overflow-hidden bg-brand-deep">
              {cat.image_url && <img src={assetUrl(cat.image_url)} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" />}
              <span className="absolute inset-0 bg-gradient-to-t from-brand-deep/85 via-brand-deep/10 to-transparent" />
              <span className="absolute left-5 right-5 bottom-5 type-display text-white text-[28px] leading-[1.05] text-balance">{cat.name}</span>
            </Link>
            {!!cat.subcategories?.length && (
              <ul className="pt-3 px-1 flex flex-wrap gap-x-3 gap-y-1 text-[14px] text-ink-2">
                {cat.subcategories.map(sub => (
                  <li key={sub.id}><Link to={`/products?subcategory_id=${sub.id}`} className="hover:text-brand hover:underline underline-offset-2">{sub.name}</Link></li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
