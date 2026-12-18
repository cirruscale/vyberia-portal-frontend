import { Link } from 'react-router-dom'
import { useCategoryTree } from '@/lib/hooks/useCategoryTree'

export function Footer() {
  const tree = useCategoryTree()
  return (
    <footer className="footer-luxe mt-24">
      <div className="shell py-14 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="w-fit text-center">
          <p className="type-wordmark text-[38px] text-brass-sheen">vyberia</p>
          <p className="mt-7 type-display italic text-[28px] leading-tight tracking-[0.06em] whitespace-nowrap text-champagne">
            Your Vibe <span className="text-brass">Our Area</span>
          </p>
        </div>

        <div>
          <h3 className="text-brass font-semibold mb-4">Shop</h3>
          <ul className="space-y-2.5 text-[15px]">
            {tree.map(c => (
              <li key={c.id}><Link to={`/products?category_id=${c.id}`} className="hover:text-champagne">{c.name}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-brass font-semibold mb-4">Your account</h3>
          <ul className="space-y-2.5 text-[15px]">
            <li><Link to="/orders" className="hover:text-champagne">Track my orders</Link></li>
            <li><Link to="/profile" className="hover:text-champagne">Profile</Link></li>
            <li><Link to="/cart" className="hover:text-champagne">Cart</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-brass font-semibold mb-4">Help</h3>
          <ul className="space-y-2.5 text-[15px]">
            <li><a href="mailto:vyberia.ltd@gmail.com" className="hover:text-champagne">vyberia.ltd@gmail.com</a></li>
            <li><a href="tel:+8801778427031" className="hover:text-champagne">01778427031</a></li>
            <li>Kazipara, Mirpur, Dhaka</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-brass/20">
        <div className="shell py-5 text-[14px] text-center sm:text-left">
          <p>&copy; {new Date().getFullYear()} Vyberia</p>
        </div>
      </div>
    </footer>
  )
}
