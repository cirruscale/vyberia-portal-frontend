import { Icon } from './Icon'

interface PaginationProps {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null

  const pages: (number | '…')[] = []
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i)
  } else {
    pages.push(1)
    if (page > 3) pages.push('…')
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i)
    if (page < totalPages - 2) pages.push('…')
    pages.push(totalPages)
  }

  const base = 'min-w-10 h-10 px-2 rounded-lg grid place-items-center text-[15px] font-medium type-num cursor-pointer'

  return (
    <nav className="flex items-center justify-center gap-1 mt-14" aria-label="Pagination">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)} className={`${base} hover:bg-mist disabled:opacity-30 disabled:cursor-not-allowed`} aria-label="Previous page">
        <Icon name="chevronLeft" className="w-5 h-5" />
      </button>
      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className="min-w-10 text-center text-ink-3">…</span>
        ) : (
          <button
            key={p}
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={`${base} ${p === page ? 'bg-brand text-white' : 'hover:bg-mist'}`}
          >
            {p}
          </button>
        )
      )}
      <button disabled={page >= totalPages} onClick={() => onChange(page + 1)} className={`${base} hover:bg-mist disabled:opacity-30 disabled:cursor-not-allowed`} aria-label="Next page">
        <Icon name="chevronRight" className="w-5 h-5" />
      </button>
    </nav>
  )
}
