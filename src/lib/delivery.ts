import type { DeliveryRate, DeliveryZone } from './types'

export const ZONES: { value: DeliveryZone; label: string }[] = [
  { value: 'inside_dhaka', label: 'Inside Dhaka' },
  { value: 'outside_dhaka', label: 'Outside Dhaka' },
]

export const zoneLabel = (zone?: DeliveryZone) => ZONES.find(z => z.value === zone)?.label ?? ''

/** Total shipping weight of some lines, in grams. */
export function totalWeight(lines: { product: { weight_grams?: number }; quantity: number }[]): number {
  return lines.reduce((s, l) => s + (l.product.weight_grams ?? 0) * l.quantity, 0)
}

/**
 * Delivery charge for an order of `grams` to `zone`: the smallest band that
 * holds the weight, else the zone's open-ended band. null when no band fits.
 * Must match DeliveryCharge in the backend's domain/delivery.go.
 */
export function deliveryCharge(rates: DeliveryRate[], zone: DeliveryZone, grams: number): number | null {
  const bands = rates
    .filter(r => r.zone === zone)
    .sort((a, b) => (a.max_weight_grams || Infinity) - (b.max_weight_grams || Infinity))
  const band = bands.find(r => r.max_weight_grams === 0 || grams <= r.max_weight_grams)
  return band ? band.charge : null
}

/** 1500 -> "1.5 kg", 300 -> "300 g" */
export function formatWeight(grams: number): string {
  return grams >= 1000 ? `${+(grams / 1000).toFixed(2)} kg` : `${grams} g`
}
