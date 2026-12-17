import type { ReactNode } from 'react'

// Narrow centred panel used by sign-in and registration.
export function AuthShell({ title, subtitle, children, back }: { title: string; subtitle?: ReactNode; children: ReactNode; back?: () => void }) {
  return (
    <div className="bg-mist py-12 md:py-20 px-5">
      <div className="mx-auto w-full max-w-[440px] bg-white rounded-3xl p-7 sm:p-9">
        {back && (
          <button onClick={back} className="text-[14px] text-ink-3 hover:text-ink mb-4 cursor-pointer">Back</button>
        )}
        <h1 className="type-display text-[40px]">{title}</h1>
        {subtitle && <div className="text-ink-2 mt-2">{subtitle}</div>}
        <div className="mt-7">{children}</div>
      </div>
    </div>
  )
}

export function FormError({ message }: { message: string }) {
  if (!message) return null
  return <p role="alert" className="rounded-xl bg-danger/5 border border-danger/30 text-danger p-3 text-[14px]">{message}</p>
}
