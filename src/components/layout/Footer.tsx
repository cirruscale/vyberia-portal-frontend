import { Link } from 'react-router-dom'
import { useCategoryTree } from '@/lib/hooks/useCategoryTree'

export function Footer() {
  const tree = useCategoryTree()
  return (
    <footer className="footer-luxe mt-24">
      <div className="shell py-14 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="type-wordmark text-[38px] text-brass-sheen w-fit">vyberia</p>
          <p className="mt-3 max-w-[320px] text-[15px] leading-relaxed">
            Phones, laptops, clothes, home and beauty, delivered across Bangladesh. Confirm with ৳150, pay the rest at your door.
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
            <li><a href="mailto:support@vyberia.com" className="hover:text-champagne">support@vyberia.com</a></li>
            <li><a href="tel:+8801700000000" className="hover:text-champagne">+880 1700-000000</a></li>
            <li>Dhaka, Bangladesh</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-brass/20">
        <div className="shell py-5 flex flex-col sm:flex-row gap-3 items-center justify-between text-[14px]">
          <p>&copy; {new Date().getFullYear()} Vyberia</p>
          <ul className="flex items-center gap-2" aria-label="Payment methods">
            {['bKash', 'Nagad', 'Rocket', 'Cash on delivery'].map(p => (
              <li key={p} className="px-3 py-1 rounded-full border border-brass/40 text-champagne text-[13px] font-medium">{p}</li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
