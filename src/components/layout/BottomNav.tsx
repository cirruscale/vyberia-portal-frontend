import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '@/lib/context/AuthContext'
import { useCart } from '@/lib/context/CartContext'
import { Icon, type IconName } from '@/components/ui/Icon'

// Pages with their own sticky action bar at the bottom hide the tab bar.
export function hasBottomNav(pathname: string) {
  return !/^\/(products\/[^/]+|checkout)$/.test(pathname)
}

const ACCOUNT_PATHS = ['/profile', '/orders', '/login', '/register']

export function BottomNav() {
  const { user } = useAuth()
  const { cartCount } = useCart()
  const { pathname } = useLocation()

  if (!hasBottomNav(pathname)) return null

  const tabs: { to: string; label: string; icon: IconName; active: boolean; badge?: number }[] = [
    { to: '/', label: 'Home', icon: 'home', active: pathname === '/' },
    { to: '/categories', label: 'Categories', icon: 'grid', active: pathname === '/categories' },
    { to: user ? '/profile' : '/login', label: 'Account', icon: 'user', active: ACCOUNT_PATHS.some(p => pathname.startsWith(p)) },
    { to: '/cart', label: 'Cart', icon: 'bag', active: pathname === '/cart', badge: cartCount },
  ]

  return (
    <nav
      aria-label="Primary"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-line pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid grid-cols-4 h-16">
        {tabs.map(t => (
          <li key={t.label}>
            <NavLink
              to={t.to}
              aria-current={t.active ? 'page' : undefined}
              className={`relative h-full flex flex-col items-center justify-center gap-1 text-[12px] ${t.active ? 'text-brand font-semibold' : 'text-ink-3'}`}
            >
              {t.active && <span className="absolute top-0 h-[3px] w-10 rounded-b-full bg-brass" />}
              <span className="relative">
                <Icon name={t.icon} className="w-6 h-6" strokeWidth={t.active ? 2.2 : 1.8} />
                {!!t.badge && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brass text-ink text-[11px] font-bold grid place-items-center type-num">
                    {t.badge > 99 ? '99+' : t.badge}
                  </span>
                )}
              </span>
              {t.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
