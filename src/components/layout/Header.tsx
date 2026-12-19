import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate, useSearchParams, useLocation } from 'react-router-dom'
import { useAuth } from '@/lib/context/AuthContext'
import { useCart } from '@/lib/context/CartContext'
import { useCategoryTree } from '@/lib/hooks/useCategoryTree'
import { Icon } from '@/components/ui/Icon'
import { MobileMenu } from './MobileMenu'
import { hasBottomNav } from './BottomNav'

export function Header() {
  const { user, logout } = useAuth()
  const { cartCount, openDrawer } = useCart()
  const tree = useCategoryTree()
  const [params] = useSearchParams()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [search, setSearch] = useState(params.get('search') ?? '')
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [bump, setBump] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => { setSearch(params.get('search') ?? '') }, [params])

  useEffect(() => {
    const onAdd = () => { setBump(true); setTimeout(() => setBump(false), 350) }
    window.addEventListener('cart-updated', onAdd)
    return () => window.removeEventListener('cart-updated', onAdd)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const close = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc) }
  }, [menuOpen])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = search.trim()
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products')
  }

  const activeCat = params.get('category_id')
  const onProducts = pathname === '/products'

  return (
    <>
      <div className="band-luxe text-[13px] tracking-[0.01em]">
        <div className="shell flex items-center justify-center gap-2 h-9 text-center">
          <Icon name="cash" className="w-4 h-4 shrink-0 text-brass" />
          <span className="hidden sm:inline">Pay the delivery charge by bKash to confirm. Pay the rest in cash when it arrives.</span>
          <span className="sm:hidden">Pay delivery by bKash, the rest on arrival</span>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-line">
        <div className="shell flex items-center gap-3 md:gap-6 h-[68px]">
          <button onClick={() => setMobileOpen(true)} className="lg:hidden -ml-2 p-2 rounded-lg hover:bg-mist cursor-pointer" aria-label="Open menu">
            <Icon name="menu" className="w-6 h-6" />
          </button>

          <Link
            to="/"
            onClick={e => { if (pathname === '/') { e.preventDefault(); window.scrollTo(0, 0); window.location.reload() } }}
            className="type-wordmark text-[26px] text-brand shrink-0"
            aria-label="Vyberia home"
          >
            vyberia
          </Link>

          <form onSubmit={submit} role="search" className="hidden md:flex flex-1 max-w-[640px] mx-auto">
            <label htmlFor="site-search" className="sr-only">Search products</label>
            <div className="relative flex-1">
              <Icon name="search" className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none" />
              <input
                id="site-search"
                name="search"
                type="search"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search phones, laptops, sarees, serums…"
                className="w-full h-11 pl-11 pr-28 rounded-xl bg-mist border-[1.5px] border-transparent text-[15px] outline-none focus:bg-white focus:border-brand transition-colors placeholder:text-ink-3"
              />
              <button type="submit" className="absolute right-1 top-1 bottom-1 px-4 rounded-[9px] bg-brand text-white text-[14px] font-semibold hover:bg-brand-deep cursor-pointer">
                Search
              </button>
            </div>
          </form>

          <nav className={`${hasBottomNav(pathname) ? 'hidden md:flex' : 'flex'} items-center gap-1 ml-auto md:ml-0`} aria-label="Account">
            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen(o => !o)}
                  aria-expanded={menuOpen}
                  className="flex items-center gap-2 h-11 px-2 md:px-3 rounded-xl hover:bg-mist cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-full bg-brand-soft text-brand grid place-items-center text-[14px] font-bold">
                    {user.name?.[0]?.toUpperCase() ?? 'U'}
                  </span>
                  <span className="hidden lg:block text-[14px] font-medium max-w-[120px] truncate">{user.name.split(' ')[0]}</span>
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white border border-line rounded-2xl shadow-[0_16px_40px_-12px_rgba(20,30,26,0.25)] p-2 animate-pop-in">
                    <div className="px-3 py-2.5">
                      <p className="text-[15px] font-semibold truncate">{user.name}</p>
                      <p className="text-[13px] text-ink-3 truncate">{user.phone || user.email}</p>
                    </div>
                    <Link to="/orders" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-mist text-[15px]"><Icon name="box" className="w-[18px] h-[18px] text-ink-3" />My orders</Link>
                    <Link to="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-mist text-[15px]"><Icon name="user" className="w-[18px] h-[18px] text-ink-3" />Profile</Link>
                    <button onClick={() => { logout(); setMenuOpen(false) }} className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-mist text-[15px] text-danger cursor-pointer">Sign out</button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" aria-label="Sign in" className="flex items-center gap-2 h-11 px-2 md:px-3 rounded-xl hover:bg-mist text-[15px] font-medium">
                <Icon name="user" className="w-[22px] h-[22px]" />
                <span className="hidden lg:inline">Sign in</span>
              </Link>
            )}

            <button
              onClick={openDrawer}
              className="relative flex items-center gap-2 h-11 px-2 md:px-3 rounded-xl hover:bg-mist cursor-pointer"
              aria-label={`Cart, ${cartCount} item${cartCount === 1 ? '' : 's'}`}
            >
              <Icon name="bag" className="w-[22px] h-[22px]" />
              <span className="hidden lg:inline text-[15px] font-medium">Cart</span>
              {cartCount > 0 && (
                <span className={`absolute top-1 left-6 lg:static min-w-[20px] h-5 px-1.5 rounded-full bg-brass text-ink text-[12px] font-bold grid place-items-center type-num ${bump ? 'animate-badge-bump' : ''}`}>
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>
          </nav>
        </div>

        {/* mobile search */}
        <form onSubmit={submit} role="search" className="md:hidden shell pb-3">
          <div className="relative">
            <Icon name="search" className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none" />
            <input
              type="search"
              name="search"
              aria-label="Search products"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search Vyberia"
              className="w-full h-11 pl-11 pr-4 rounded-xl bg-mist text-[16px] outline-none border-[1.5px] border-transparent focus:bg-white focus:border-brand"
            />
          </div>
        </form>

        {/* category rail */}
        <div className="hidden lg:block border-t border-line">
          <nav className="shell flex items-center gap-1 h-12 text-[15px]" aria-label="Categories">
            <NavLink
              to="/products"
              className={() => `px-3 h-9 grid place-items-center rounded-lg font-medium ${onProducts && !activeCat && !params.get('subcategory_id') ? 'bg-brand-soft text-brand' : 'hover:bg-mist'}`}
            >
              All products
            </NavLink>
            {tree.map(cat => (
              <div key={cat.id} className="relative group">
                <Link
                  to={`/products?category_id=${cat.id}`}
                  className={`px-3 h-9 flex items-center gap-1 rounded-lg ${activeCat === cat.id ? 'bg-brand-soft text-brand font-medium' : 'hover:bg-mist'}`}
                >
                  {cat.name}
                  {!!cat.subcategories?.length && <Icon name="chevronDown" className="w-3.5 h-3.5 text-ink-3" />}
                </Link>
                {!!cat.subcategories?.length && (
                  <div className="absolute left-0 top-full pt-1 hidden group-hover:block group-focus-within:block z-10">
                    <div className="w-56 bg-white border border-line rounded-xl shadow-[0_16px_40px_-12px_rgba(20,30,26,0.25)] p-1.5">
                      {cat.subcategories.map(sub => (
                        <Link key={sub.id} to={`/products?subcategory_id=${sub.id}`} className="block px-3 py-2 rounded-lg hover:bg-mist text-[14px]">
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
            <Link to="/products?sort_by=trending" className="ml-auto px-3 h-9 grid place-items-center rounded-lg hover:bg-mist text-brand font-medium">
              Trending this week
            </Link>
          </nav>
        </div>
      </header>

      {mobileOpen && <MobileMenu tree={tree} onClose={() => setMobileOpen(false)} />}
    </>
  )
}
