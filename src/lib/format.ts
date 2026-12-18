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
export const DELIVERY_FEE = 150
export const ADVANCE_AMOUNT = 150

// bKash is the only wallet accepted for now. The number is a build variable
// (VITE_BKASH_NUMBER), set in .env.local and in the Cloudflare build settings.
export const BKASH_NUMBER: string = import.meta.env.VITE_BKASH_NUMBER || ''
