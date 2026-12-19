const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export function assetUrl(url?: string): string {
  if (!url) return ''
  return url.startsWith('http') ? url : `${BASE_URL}${url}`
}

export function taka(amount: number): string {
  return `৳${amount.toLocaleString('en-IN')}`
}

export function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Checkout rules shared by cart, buy-now and order screens.
// The bKash amount that confirms an order: the delivery charge plus the highest
// advance set on any of its products in the CMS, capped at the total. 0 (free
// delivery, no product advance) means full cash on delivery.
// Must match orderAdvance in the backend's usecase/order_payment.go.
export function orderAdvance(products: { advance_amount?: number }[], delivery: number, total: number): number {
  const highest = products.reduce((m, p) => Math.max(m, p.advance_amount ?? 0), 0)
  return Math.min(delivery + highest, total)
}

// bKash is the only wallet accepted for now. The number is a build variable
// (VITE_BKASH_NUMBER), set in .env.local and in the Cloudflare build settings.
export const BKASH_NUMBER: string = import.meta.env.VITE_BKASH_NUMBER || ''
