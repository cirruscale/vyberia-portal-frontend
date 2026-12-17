import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/lib/context/AuthContext'
import { portalAuth } from '@/lib/api/auth'
import { AuthShell, FormError } from '@/components/layout/AuthShell'

type Step = 'phone' | 'password' | 'set-password'

export default function LoginPage() {
  const { login, loginWithOutput, user } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('phone')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => { if (user) navigate('/') }, [user, navigate])

  const back = () => { setStep('phone'); setError('') }

  const handleCheckPhone = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      const res = await portalAuth.checkPhone(phone)
      if (!res.data) { setError('We could not check that number. Try again.'); return }
      if (!res.data.user_exists) { navigate(`/register?phone=${encodeURIComponent(phone)}`); return }
      setStep(res.data.has_password ? 'password' : 'set-password')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not check that number. Try again.')
    } finally { setLoading(false) }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try { await login(phone, password); navigate('/') }
    catch (err) { setError(err instanceof Error ? err.message : 'That password is not right.') }
    finally { setLoading(false) }
  }

  const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) { setError('The two passwords are different.'); return }
    if (newPassword.length < 6) { setError('Use at least 6 characters.'); return }
    setError(''); setLoading(true)
    try {
      const res = await portalAuth.setPassword({ phone, password: newPassword })
      if (res.data) { loginWithOutput(res.data); navigate('/') }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not set the password. Try again.')
    } finally { setLoading(false) }
  }

  if (step === 'password') return (
    <AuthShell title="Enter your password" subtitle={<>Signing in as <strong className="text-ink type-num">{phone}</strong></>} back={back}>
      <form onSubmit={handleLogin} className="space-y-5">
        <label className="block"><span className="field-label">Password</span>
          <input type="password" required autoFocus autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="field" />
        </label>
        <FormError message={error} />
        <button type="submit" disabled={loading} className="btn btn-primary w-full h-12">{loading ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </AuthShell>
  )

  if (step === 'set-password') return (
    <AuthShell title="Set a password" subtitle={<>You've ordered with <strong className="text-ink type-num">{phone}</strong> before. Set a password to see those orders.</>} back={back}>
      <form onSubmit={handleSetPassword} className="space-y-5">
        <label className="block"><span className="field-label">New password</span>
          <input type="password" required autoFocus autoComplete="new-password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="field" />
          <span className="field-hint block">At least 6 characters.</span>
        </label>
        <label className="block"><span className="field-label">Type it again</span>
          <input type="password" required autoComplete="new-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="field" />
        </label>
        <FormError message={error} />
        <button type="submit" disabled={loading} className="btn btn-primary w-full h-12">{loading ? 'Saving…' : 'Set password and sign in'}</button>
      </form>
    </AuthShell>
  )

  return (
    <AuthShell title="Sign in" subtitle={<>New to Vyberia? <Link to="/register" className="text-brand font-semibold underline underline-offset-2">Create an account</Link></>}>
      <form onSubmit={handleCheckPhone} className="space-y-5">
        <label className="block"><span className="field-label">Mobile number</span>
          <input type="tel" required autoFocus autoComplete="tel" inputMode="tel" value={phone} onChange={e => setPhone(e.target.value)} className="field" placeholder="01XXXXXXXXX" />
        </label>
        <FormError message={error} />
        <button type="submit" disabled={loading} className="btn btn-primary w-full h-12">{loading ? 'Checking…' : 'Continue'}</button>
      </form>
      <p className="mt-8 text-center text-[13px] text-ink-3">
        Staff? <Link to="/cms/login" className="hover:text-brand underline underline-offset-2">Go to the admin panel</Link>
      </p>
    </AuthShell>
  )
}
