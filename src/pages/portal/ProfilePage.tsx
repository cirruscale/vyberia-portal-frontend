import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/lib/context/AuthContext'
import { portalAuth } from '@/lib/api/auth'
import { FormError } from '@/components/layout/AuthShell'

export default function ProfilePage() {
  const { user, loading, loginWithOutput } = useAuth()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [oldPass, setOldPass] = useState('')
  const [newPass, setNewPass] = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [saving, setSaving] = useState(false)
  const [changingPass, setChangingPass] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [passOk, setPassOk] = useState('')
  const [passErr, setPassErr] = useState('')

  if (loading) return <div className="shell max-w-[640px] py-16"><div className="h-72 rounded-2xl skeleton-shimmer" /></div>

  if (!user) return (
    <div className="shell py-24 text-center">
      <h1 className="type-display text-[44px]">Sign in to see your profile</h1>
      <Link to="/login" className="btn btn-primary mt-6">Sign in</Link>
    </div>
  )

  const handleProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true); setMsg(''); setErr('')
    try {
      await portalAuth.updateProfile({ name: name || user.name, phone: phone || undefined })
      setMsg('Details saved.')
    } catch (e) { setErr(e instanceof Error ? e.message : 'We could not save your details.') }
    finally { setSaving(false) }
  }

  const checkNew = () => {
    if (newPass !== confirmPass) { setPassErr('The two passwords are different.'); return false }
    if (newPass.length < 6) { setPassErr('Use at least 6 characters.'); return false }
    return true
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPassOk(''); setPassErr('')
    if (!checkNew()) return
    setChangingPass(true)
    try {
      await portalAuth.changePassword({ old_password: oldPass, new_password: newPass })
      setPassOk('Password changed.')
      setOldPass(''); setNewPass(''); setConfirmPass('')
    } catch (e) { setPassErr(e instanceof Error ? e.message : 'We could not change the password.') }
    finally { setChangingPass(false) }
  }

  const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPassOk(''); setPassErr('')
    if (!checkNew()) return
    setChangingPass(true)
    try {
      const res = await portalAuth.setPassword({ phone: user.phone!, password: newPass })
      if (res.data) { loginWithOutput(res.data); setPassOk('Password set.'); setNewPass(''); setConfirmPass('') }
    } catch (e) { setPassErr(e instanceof Error ? e.message : 'We could not set the password.') }
    finally { setChangingPass(false) }
  }

  return (
    <div className="shell max-w-[680px] pt-8">
      <div className="flex items-center gap-4">
        <span className="w-16 h-16 rounded-full bg-brand text-white grid place-items-center text-[26px] font-bold">{user.name.charAt(0).toUpperCase()}</span>
        <div>
          <h1 className="type-display text-[40px]">{user.name}</h1>
          <p className="text-ink-3 type-num">{user.phone || user.email}</p>
        </div>
      </div>

      <section className="mt-10 rounded-2xl border border-line p-6" aria-labelledby="details-h">
        <h2 id="details-h" className="font-bold text-[18px] mb-5">Your details</h2>
        <form onSubmit={handleProfile} className="space-y-5">
          <label className="block"><span className="field-label">Full name</span>
            <input value={name || user.name} onChange={e => setName(e.target.value)} autoComplete="name" className="field" />
          </label>
          <label className="block"><span className="field-label">Mobile number</span>
            <input type="tel" value={phone || user.phone || ''} onChange={e => setPhone(e.target.value)} autoComplete="tel" className="field" />
          </label>
          {msg && <p role="status" className="text-leaf font-medium">{msg}</p>}
          <FormError message={err} />
          <button type="submit" disabled={saving} className="btn btn-primary">{saving ? 'Saving…' : 'Save details'}</button>
        </form>
      </section>

      <section className="mt-5 rounded-2xl border border-line p-6" aria-labelledby="pass-h">
        <h2 id="pass-h" className="font-bold text-[18px]">{user.has_password ? 'Change password' : 'Set a password'}</h2>
        {!user.has_password && <p className="text-ink-2 mt-1">Your account was made when you ordered as a guest. Set a password so only you can sign in.</p>}
        <form onSubmit={user.has_password ? handleChangePassword : handleSetPassword} className="space-y-5 mt-5">
          {user.has_password && (
            <label className="block"><span className="field-label">Current password</span>
              <input type="password" required autoComplete="current-password" value={oldPass} onChange={e => setOldPass(e.target.value)} className="field" />
            </label>
          )}
          <label className="block"><span className="field-label">New password</span>
            <input type="password" required autoComplete="new-password" value={newPass} onChange={e => setNewPass(e.target.value)} className="field" />
            <span className="field-hint block">At least 6 characters.</span>
          </label>
          <label className="block"><span className="field-label">Type it again</span>
            <input type="password" required autoComplete="new-password" value={confirmPass} onChange={e => setConfirmPass(e.target.value)} className="field" />
          </label>
          {passOk && <p role="status" className="text-leaf font-medium">{passOk}</p>}
          <FormError message={passErr} />
          <button type="submit" disabled={changingPass} className="btn btn-outline">
            {changingPass ? 'Saving…' : user.has_password ? 'Change password' : 'Set password'}
          </button>
        </form>
      </section>
    </div>
  )
}
