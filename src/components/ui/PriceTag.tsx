import { taka } from '@/lib/format'

type Size = 'md' | 'lg' | 'xl'
type Ground = 'paper' | 'brand' | 'mist'

// The punched brass tag. The hole takes the colour of whatever sits behind it.
export function PriceTag({ amount, size = 'md', on = 'paper', className = '' }: { amount: number; size?: Size; on?: Ground; className?: string }) {
  const sizeCls = size === 'md' ? '' : `price-tag--${size}`
  const groundCls = on === 'paper' ? '' : `price-tag--on-${on}`
  return <span className={`price-tag ${sizeCls} ${groundCls} ${className}`}>{taka(amount)}</span>
}
