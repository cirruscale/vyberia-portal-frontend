import { useEffect, useState } from 'react'
import { deliveryRates } from '@/lib/api/delivery'
import type { DeliveryRate } from '@/lib/types'

// One request per page load, shared by product, cart and checkout pages.
let cached: Promise<DeliveryRate[]> | null = null

function loadRates(): Promise<DeliveryRate[]> {
  if (!cached) {
    cached = deliveryRates.list()
      .then(r => r.data ?? [])
      .catch(() => { cached = null; return [] })
  }
  return cached
}

/** null while loading */
export function useDeliveryRates(): DeliveryRate[] | null {
  const [rates, setRates] = useState<DeliveryRate[] | null>(null)
  useEffect(() => {
    let alive = true
    loadRates().then(r => { if (alive) setRates(r) })
    return () => { alive = false }
  }, [])
  return rates
}
