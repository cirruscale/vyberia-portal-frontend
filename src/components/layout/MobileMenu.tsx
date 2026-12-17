import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/lib/context/AuthContext'
import { Icon } from '@/components/ui/Icon'
import type { Category } from '@/lib/types'

export function MobileMenu({ tree, onClose }: { tree: Category[]; onClose: () => void }) {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState<string | null>(null)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', esc)
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', esc) }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="absolute inset-0 bg-ink/40 animate-fade-in" onClick={onClose} />
      <div className="absolute inset-y-0 left-0 w-[86%] max-w-[360px] bg-white flex flex-col animate-drawer-in-left">
        <div className="flex items-center justify-between px-5 h-16 border-b border-line">
          <span className="type-wordmark text-[24px] text-brand">vyberia</span>
          <button onClick={onClose} className="p-2 -mr-2 rounded-lg hover:bg-mist cursor-pointer" aria-label="Close menu">
            <Icon name="close" className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3">
          <Link to="/products" onClick={onClose} className="block px-3 py-3 rounded-lg hover:bg-mist text-[16px] font-medium">All products</Link>
          <Link to="/products?sort_by=trending" onClick={onClose} className="block px-3 py-3 rounded-lg hover:bg-mist text-[16px] font-medium text-brand">Trending this week</Link>
          <p className="px-3 pt-5 pb-2 text-[13px] text-ink-3">Shop by category</p>
          {tree.map(cat => (
            <div key={cat.id}>
              <div className="flex items-center">
                <Link to={`/products?category_id=${cat.id}`} onClick={onClose} className="flex-1 px-3 py-3 rounded-lg hover:bg-mist text-[16px]">{cat.name}</Link>
                {!!cat.subcategories?.length && (
                  <button
                    onClick={() => setOpen(o => o === cat.id ? null : cat.id)}
                    aria-expanded={open === cat.id}
                    aria-label={`Show ${cat.name} subcategories`}
                    className="p-3 rounded-lg hover:bg-mist cursor-pointer"
                  >
                    <Icon name="chevronDown" className={`w-4 h-4 transition-transform ${open === cat.id ? 'rotate-180' : ''}`} />
                  </button>
                )}
              </div>
              {open === cat.id && (
                <div className="ml-3 pl-3 border-l-2 border-brand-soft mb-2">
                  {cat.subcategories!.map(sub => (
                    <Link key={sub.id} to={`/products?subcategory_id=${sub.id}`} onClick={onClose} className="block px-3 py-2.5 rounded-lg hover:bg-mist text-[15px] text-ink-2">{sub.name}</Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="border-t border-line p-4">
          {user ? (
            <div className="space-y-1">
              <Link to="/orders" onClick={onClose} className="block px-3 py-2.5 rounded-lg hover:bg-mist text-[15px]">My orders</Link>
              <Link to="/profile" onClick={onClose} className="block px-3 py-2.5 rounded-lg hover:bg-mist text-[15px]">Profile</Link>
              <button onClick={() => { logout(); onClose() }} className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-mist text-[15px] text-danger cursor-pointer">Sign out</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link to="/login" onClick={onClose} className="btn btn-outline">Sign in</Link>
              <Link to="/register" onClick={onClose} className="btn btn-primary">Create account</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
