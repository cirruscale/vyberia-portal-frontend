import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/lib/context/AuthContext'
import { AuthShell, FormError } from '@/components/layout/AuthShell'

export default function RegisterPage() {
  const { register, user } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [form, setForm] = useState({ name: '', phone: params.get('phone') || '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => { if (user) navigate('/') }, [user, navigate])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await register(form.name, form.phone, form.password, form.email || undefined)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not create the account. Try again.')
    } finally { setLoading(false) }
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <AuthShell title="Create an account" subtitle={<>Already have one? <Link to="/login" className="text-brand font-semibold underline underline-offset-2">Sign in</Link></>}>
      <form onSubmit={submit} className="space-y-5">
        <label className="block"><span className="field-label">Full name</span>
          <input required autoComplete="name" value={form.name} onChange={set('name')} className="field" />
        </label>
        <label className="block"><span className="field-label">Mobile number</span>
          <input type="tel" required autoComplete="tel" inputMode="tel" placeholder="01XXXXXXXXX" value={form.phone} onChange={set('phone')} className="field" />
          <span className="field-hint block">You'll sign in with this number.</span>
        </label>
        <label className="block"><span className="field-label">Email <span className="font-normal text-ink-3">(optional)</span></span>
          <input type="email" autoComplete="email" value={form.email} onChange={set('email')} className="field" />
        </label>
        <label className="block"><span className="field-label">Password</span>
          <input type="password" required minLength={6} autoComplete="new-password" value={form.password} onChange={set('password')} className="field" />
          <span className="field-hint block">At least 6 characters.</span>
        </label>
        <FormError message={error} />
        <button type="submit" disabled={loading} className="btn btn-primary w-full h-12">{loading ? 'Creating account…' : 'Create account'}</button>
      </form>
    </AuthShell>
  )
}
