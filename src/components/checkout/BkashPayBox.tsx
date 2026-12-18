import { useState } from 'react'
import { BKASH_NUMBER, taka } from '@/lib/format'

// Shows the bKash number to send the advance to, with a copy button.
export function BkashPayBox({ amount }: { amount: number }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(BKASH_NUMBER)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* clipboard blocked: the number is still visible to type */ }
  }

  return (
    <div className="rounded-xl border-[1.5px] border-brand bg-brand-soft p-4">
      <p className="text-[14px] text-ink-2">Send Money <strong className="text-ink type-num">{taka(amount)}</strong> by bKash to</p>
      {BKASH_NUMBER ? (
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <a href={`tel:${BKASH_NUMBER}`} className="text-[22px] sm:text-[24px] font-bold text-brand type-num tracking-wide">{BKASH_NUMBER}</a>
          <button type="button" onClick={copy} className="btn btn-outline h-11 px-4 text-[14px]" aria-live="polite">
            {copied ? 'Copied' : 'Copy number'}
          </button>
        </div>
      ) : (
        <p className="mt-1 text-danger text-[14px]">The bKash number is not set up yet. Please call us to pay.</p>
      )}
      <p className="text-[13px] text-ink-3 mt-2">Then enter the transaction ID from the bKash confirmation SMS below.</p>
    </div>
  )
}
