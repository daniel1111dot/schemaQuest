'use client'

import Link from 'next/link'
import { useEffect, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, Key, ShieldCheck } from '@phosphor-icons/react'
import { getSupabase } from '@/lib/supabase'
import { useLearning } from '@/components/learning-provider'

type Mode = 'signin' | 'signup' | 'reset'

export default function Account() {
  const { user, configured, ready, progress } = useLearning()
  const [mode, setMode] = useState<Mode>('signin')
  const [recovery, setRecovery] = useState(false)
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  useEffect(() => {
    setRecovery(new URLSearchParams(window.location.search).get('recovery') === '1')
  }, [])

  function changeMode(next: Mode) {
    setMode(next)
    setError('')
    setMessage('')
    setSent(false)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const supabase = getSupabase()
    if (!supabase || busy) return
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email')).trim()
    const password = String(form.get('password'))
    setBusy(true)
    setError('')
    setMessage('')
    try {
      if (mode === 'reset') {
        const { error: failure } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/account?recovery=1` })
        if (failure) throw failure
        setSent(true)
        return
      }
      const credentials = { email, password }
      const { data, error: failure } = mode === 'signin'
        ? await supabase.auth.signInWithPassword(credentials)
        : await supabase.auth.signUp({ ...credentials, options: { emailRedirectTo: `${window.location.origin}/account` } })
      if (failure) throw failure
      if (data.session) router.push('/dashboard')
      else setSent(true)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Account access failed. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const supabase = getSupabase()
    if (!supabase || busy) return
    const password = String(new FormData(event.currentTarget).get('password'))
    setBusy(true)
    setError('')
    try {
      const { error: failure } = await supabase.auth.updateUser({ password })
      if (failure) throw failure
      setRecovery(false)
      setMessage('Password updated. Your account is ready.')
      router.replace('/account')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'We could not update your password. Please request a new reset link.')
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    setBusy(true)
    setError('')
    try {
      const { error: failure } = await getSupabase()!.auth.signOut({ scope: 'local' })
      if (failure) throw failure
      router.push('/')
    } catch {
      setError('We could not sign you out. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (!ready && !recovery) return <section className="account-panel account-loading" role="status"><span className="account-symbol"><ShieldCheck size={29} /></span><h1>Getting your account ready…</h1></section>

  if (recovery) return <section className="account-panel">
    <span className="account-symbol"><Key size={29} /></span>
    <p className="eyebrow">Password recovery</p>
    <h1>Choose a new password.</h1>
    {!ready ? <p role="status">Preparing your secure reset…</p> : user ? <form onSubmit={updatePassword}>
      <label htmlFor="new-password">New password</label>
      <input id="new-password" name="password" type="password" autoComplete="new-password" minLength={8} required disabled={busy} />
      <p className="field-note">Use at least 8 characters.</p>
      <button className="button primary" type="submit" disabled={busy}>{busy ? 'Updating…' : 'Update password'}<ArrowRight size={18} /></button>
    </form> : <><p>This reset link is invalid or has expired.</p><button className="text-link" onClick={() => { setRecovery(false); changeMode('reset'); router.replace('/account') }}>Request another link</button></>}
    {error && <p className="feedback error" role="alert">{error}</p>}
  </section>

  return <section className="account-panel">
    <span className="account-symbol"><ShieldCheck size={29} /></span>
    <p className="eyebrow">Your learning, remembered</p>
    <h1>{user ? 'Your account.' : mode === 'signup' ? 'Create your account.' : mode === 'reset' ? 'Reset your password.' : 'Welcome back.'}</h1>
    {user ? <>
      <p className="account-email">Signed in as {user.email}</p>
      <p>Your completed lessons and progress are saved to this account.</p>
      {message && <p className="feedback success" role="status">{message}</p>}
      <Link className="button primary" href="/dashboard">Continue learning<ArrowRight size={18} /></Link>
      <button className="text-link" disabled={busy} onClick={signOut}>{busy ? 'Signing out…' : 'Sign out'}</button>
    </> : !configured ? <>
      <p>Account access is unavailable. You can still use the local demo on this device.</p>
      <Link className="button primary" href="/dashboard">Continue as guest<ArrowRight size={18} /></Link>
    </> : sent ? <div className="account-success" role="status">
      <h2>Check your email.</h2>
      <p>{mode === 'reset' ? 'Open the password reset link we sent you.' : 'Open the confirmation link, then return to sign in.'}</p>
      <button className="text-link" onClick={() => changeMode('signin')}><ArrowLeft size={16} />Back to sign in</button>
    </div> : <>
      <p>{mode === 'signin' ? 'Sign in to resume your saved learning.' : mode === 'signup' ? 'Save your progress across devices.' : 'Enter your email and we’ll send a secure reset link.'}</p>
      <form onSubmit={submit}>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required disabled={busy} />
        {mode !== 'reset' && <>
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} minLength={mode === 'signup' ? 8 : undefined} required disabled={busy} />
          {mode === 'signup' && <p className="field-note">Use at least 8 characters.</p>}
        </>}
        {(progress.completed.length > 0 || progress.attempts.length > 0) && <p className="field-note">Your current guest progress stays on this device.</p>}
        <button className="button primary" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send reset link'}<ArrowRight size={18} /></button>
      </form>
      {mode === 'signin' && <button className="text-link account-helper" disabled={busy} onClick={() => changeMode('reset')}>Forgot password?</button>}
      <button className="text-link" disabled={busy} onClick={() => changeMode(mode === 'signin' ? 'signup' : 'signin')}>{mode === 'signin' ? 'New here? Create an account' : <><ArrowLeft size={16} />Back to sign in</>}</button>
      <div className="guest-divider"><span>or</span></div>
      <Link className="text-link guest-link" href="/dashboard">Continue as guest</Link>
    </>}
    {error && <p className="feedback error" role="alert">{error}</p>}
  </section>
}
