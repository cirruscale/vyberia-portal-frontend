import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCmsAuth } from '@/lib/context/CmsAuthContext'
import { cmsDeliveryRates } from '@/lib/api/delivery'
import { ZONES, formatWeight } from '@/lib/delivery'
import { taka } from '@/lib/format'
import { Button } from '@/components/ui/Button'
import type { DeliveryRate, DeliveryZone } from '@/lib/types'

const inputCls = 'w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-brand'
const emptyForm = { zone: 'inside_dhaka' as DeliveryZone, max_kg: '', charge: '' }

// Weight bands per zone. An order's delivery charge is the band that holds its
// total weight: the smallest "up to" limit at or above it, else the open-ended band.
export default function CMSDeliveryRatesPage() {
  const { user, loading: authLoading } = useCmsAuth()
  const navigate = useNavigate()
  const [rates, setRates] = useState<DeliveryRate[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(emptyForm)
  const [editing, setEditing] = useState<DeliveryRate | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!authLoading && !user) navigate('/cms/login', { replace: true })
  }, [user, authLoading, navigate])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await cmsDeliveryRates.list()
      setRates(r.data ?? [])
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { if (user) load() }, [user, load])

  const reset = () => { setForm(emptyForm); setEditing(null); setError('') }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setSaving(true)
    const data = {
      zone: form.zone,
      max_weight_grams: Math.round((parseFloat(form.max_kg) || 0) * 1000),
      charge: parseInt(form.charge) || 0,
    }
    try {
      if (editing) await cmsDeliveryRates.update(editing.id, data)
      else await cmsDeliveryRates.create(data)
      reset()
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the rate')
    } finally { setSaving(false) }
  }

  const edit = (r: DeliveryRate) => {
    setEditing(r)
    setForm({ zone: r.zone, max_kg: r.max_weight_grams ? String(r.max_weight_grams / 1000) : '', charge: String(r.charge) })
    setError('')
  }

  const remove = async (r: DeliveryRate) => {
    if (!confirm('Delete this delivery rate?')) return
    await cmsDeliveryRates.delete(r.id)
    if (editing?.id === r.id) reset()
    load()
  }

  const bandLabel = (zoneRates: DeliveryRate[], i: number) => {
    const r = zoneRates[i]
    const prev = i > 0 ? zoneRates[i - 1].max_weight_grams : 0
    if (r.max_weight_grams === 0) return prev ? `Above ${formatWeight(prev)}` : 'Any weight'
    return prev ? `${formatWeight(prev)} to ${formatWeight(r.max_weight_grams)}` : `Up to ${formatWeight(r.max_weight_grams)}`
  }

  if (loading) return (
    <div className="p-8 flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#C4A87A', borderTopColor: 'transparent' }} />
    </div>
  )

  return (
    <div className="p-8 w-full">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Delivery rates</h1>
        <p className="text-slate-500 text-sm mt-0.5">
          Charge by the order's total weight (each product's weight × quantity). Leave "up to" blank for a band that covers anything heavier.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h2 className="text-sm font-bold text-slate-800 mb-4">{editing ? 'Edit rate' : 'New rate'}</h2>
          <form onSubmit={submit} className="space-y-3">
            <label className="block">
              <span className="text-xs text-slate-500">Area</span>
              <select value={form.zone} onChange={e => setForm(p => ({ ...p, zone: e.target.value as DeliveryZone }))} className={inputCls}>
                {ZONES.map(z => <option key={z.value} value={z.value}>{z.label}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-xs text-slate-500">Up to weight (kg)</span>
              <input type="number" min="0" step="0.001" placeholder="Blank = no upper limit" value={form.max_kg} onChange={e => setForm(p => ({ ...p, max_kg: e.target.value }))} className={inputCls} />
            </label>
            <label className="block">
              <span className="text-xs text-slate-500">Delivery charge (৳)</span>
              <input required type="number" min="0" value={form.charge} onChange={e => setForm(p => ({ ...p, charge: e.target.value }))} className={inputCls} />
            </label>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-2 pt-1">
              <Button type="submit" loading={saving} size="sm">{editing ? 'Update' : 'Add rate'}</Button>
              {editing && <Button type="button" variant="ghost" size="sm" onClick={reset}>Cancel</Button>}
            </div>
          </form>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          {ZONES.map(z => {
            const zoneRates = rates.filter(r => r.zone === z.value)
            return (
              <div key={z.value} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-800">{z.label}</h3>
                </div>
                {zoneRates.length === 0 ? (
                  <p className="p-6 text-sm text-red-600">No rates: orders to this area can't be placed.</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead style={{ background: '#F8FAFC' }}>
                      <tr className="text-left text-xs text-slate-500">
                        <th className="px-5 py-2.5 font-medium">Order weight</th>
                        <th className="px-5 py-2.5 font-medium">Charge</th>
                        <th className="px-5 py-2.5" />
                      </tr>
                    </thead>
                    <tbody>
                      {zoneRates.map((r, i) => (
                        <tr key={r.id} className={`border-t border-slate-100 ${editing?.id === r.id ? 'bg-amber-50' : ''}`}>
                          <td className="px-5 py-3 text-slate-700">{bandLabel(zoneRates, i)}</td>
                          <td className="px-5 py-3 font-semibold text-slate-900">{taka(r.charge)}</td>
                          <td className="px-5 py-3 text-right whitespace-nowrap">
                            <button onClick={() => edit(r)} className="text-xs font-medium text-brand hover:underline mr-3 cursor-pointer">Edit</button>
                            <button onClick={() => remove(r)} className="text-xs font-medium text-red-600 hover:underline cursor-pointer">Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                {zoneRates.length > 0 && zoneRates[zoneRates.length - 1].max_weight_grams !== 0 && (
                  <p className="px-5 py-3 text-xs text-amber-700 bg-amber-50 border-t border-amber-100">
                    Orders heavier than {formatWeight(zoneRates[zoneRates.length - 1].max_weight_grams)} can't be placed. Add a band with no upper limit to cover them.
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
