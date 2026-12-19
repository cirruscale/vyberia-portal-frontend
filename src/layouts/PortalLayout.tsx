import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AuthProvider } from '../lib/context/AuthContext'
import { CartProvider } from '../lib/context/CartContext'
import { Header } from '../components/layout/Header'
import { Footer } from '../components/layout/Footer'
import { CartDrawer } from '../components/layout/CartDrawer'
import { BottomNav, hasBottomNav } from '../components/layout/BottomNav'

export default function PortalLayout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  return (
    <AuthProvider>
      <CartProvider>
        <div className={`min-h-screen flex flex-col bg-white ${hasBottomNav(pathname) ? 'pb-[calc(64px+env(safe-area-inset-bottom))] md:pb-0' : ''}`}>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 btn btn-primary">Skip to content</a>
          <Header />
          <main id="main" className="flex-1 w-full">
            <Outlet />
          </main>
          <Footer />
          <BottomNav />
          <CartDrawer />
        </div>
      </CartProvider>
    </AuthProvider>
  )
}
