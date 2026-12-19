// The real checkout rules, in the order a shopper meets them.
const steps: { title: string; body: string }[] = [
  { title: 'Pay delivery by bKash', body: 'Send the delivery charge by bKash to confirm and enter the transaction ID. Checkout shows the exact amount.' },
  { title: 'We deliver to your door', body: 'Anywhere in Bangladesh. We call the number you give us before we set out.' },
  { title: 'Pay the rest in cash', body: 'Check the item, then pay what is left to the rider. No card needed.' },
]

export function HowOrderingWorks() {
  return (
    <section className="shell mt-6" aria-labelledby="how-heading">
      <h2 id="how-heading" className="sr-only">How ordering works</h2>
      <ol className="grid md:grid-cols-3 rounded-[20px] border border-line divide-y md:divide-y-0 md:divide-x divide-line">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-4 p-5 md:p-7">
            <span className="type-display text-[44px] leading-[0.9] text-brass w-7 shrink-0 type-num" aria-hidden="true">{i + 1}</span>
            <div>
              <p className="font-semibold">{s.title}</p>
              <p className="text-[14px] text-ink-2 mt-0.5 leading-relaxed">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
