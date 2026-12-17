import { clsx } from 'clsx'

type Variant = 'green' | 'yellow' | 'red' | 'blue' | 'gray' | 'purple' | 'orange'

const variants: Record<Variant, string> = {
  green:  'bg-[#E3F4EC] text-[#17704A]',
  yellow: 'bg-[#FFF3CC] text-[#7A5A00]',
  red:    'bg-[#FBE7E7] text-[#A42E2E]',
  blue:   'bg-[#F3ECDD] text-[#1C1915]',
  gray:   'bg-[#F5F3EF] text-[#4F4A44]',
  purple: 'bg-[#EFE7FA] text-[#5B3A99]',
  orange: 'bg-[#FDEBDD] text-[#9A4A12]',
}

interface BadgeProps {
  children: React.ReactNode
  variant?: Variant
  className?: string
}

export function Badge({ children, variant = 'gray', className }: BadgeProps) {
  return (
    <span className={clsx('inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[13px] font-semibold whitespace-nowrap', variants[variant], className)}>
      {children}
    </span>
  )
}

const ORDER_LABEL: Record<string, string> = {
  pending: 'Waiting to confirm', paid: 'Paid', processing: 'Packing',
  shipped: 'On the way', delivered: 'Delivered', cancelled: 'Cancelled',
}

export function OrderStatusBadge({ status }: { status: string }) {
  const map: Record<string, Variant> = {
    pending: 'yellow', paid: 'blue', processing: 'blue',
    shipped: 'purple', delivered: 'green', cancelled: 'red',
  }
  return <Badge variant={map[status] ?? 'gray'}>{ORDER_LABEL[status] ?? status}</Badge>
}

export function ProductStatusBadge({ status }: { status: string }) {
  const map: Record<string, Variant> = { active: 'green', draft: 'yellow', archived: 'gray' }
  return <Badge variant={map[status] ?? 'gray'} className="capitalize">{status}</Badge>
}

const ADVANCE_LABEL: Record<string, string> = {
  not_required: 'No advance', pending: 'Advance not sent', submitted: 'Advance being checked',
  verified: 'Advance received', rejected: 'Advance rejected',
}

export function AdvanceStatusBadge({ status }: { status: string }) {
  const map: Record<string, Variant> = {
    not_required: 'gray', pending: 'yellow', submitted: 'blue',
    verified: 'green', rejected: 'red',
  }
  return <Badge variant={map[status] ?? 'gray'}>{ADVANCE_LABEL[status] ?? status.replace(/_/g, ' ')}</Badge>
}
