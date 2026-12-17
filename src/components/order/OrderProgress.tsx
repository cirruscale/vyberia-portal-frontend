import { Icon } from '@/components/ui/Icon'
import type { OrderStatus } from '@/lib/types'

const STAGES: { key: OrderStatus[]; label: string }[] = [
  { key: ['pending'], label: 'Placed' },
  { key: ['paid', 'processing'], label: 'Packing' },
  { key: ['shipped'], label: 'On the way' },
  { key: ['delivered'], label: 'Delivered' },
]

export function OrderProgress({ status }: { status: OrderStatus }) {
  if (status === 'cancelled') {
    return <p className="rounded-xl bg-danger/5 text-danger font-medium p-4">This order was cancelled.</p>
  }
  const current = STAGES.findIndex(s => s.key.includes(status))

  return (
    <ol className="grid grid-cols-4" aria-label="Delivery progress">
      {STAGES.map((s, i) => {
        const done = i <= current
        return (
          <li key={s.label} className="relative flex flex-col items-center text-center" aria-current={i === current ? 'step' : undefined}>
            {i > 0 && <span className={`absolute top-4 right-1/2 w-full h-[3px] -z-0 ${i <= current ? 'bg-brand' : 'bg-line'}`} aria-hidden="true" />}
            <span className={`relative z-10 w-8 h-8 rounded-full grid place-items-center text-[14px] font-bold ${done ? 'bg-brand text-white' : 'bg-white border-2 border-line text-ink-3'}`}>
              {i < current ? <Icon name="check" className="w-4 h-4" strokeWidth={2.6} /> : i + 1}
            </span>
            <span className={`mt-2 text-[13px] sm:text-[14px] ${i === current ? 'font-bold text-ink' : done ? 'text-ink-2' : 'text-ink-3'}`}>{s.label}</span>
          </li>
        )
      })}
    </ol>
  )
}
