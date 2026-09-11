'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import { accountError, safeReturnPath } from '@/lib/account-access'
import { getSupabase } from '@/lib/supabase'
import { useLearning } from '@/components/learning-provider'

type Mode = 'signin' | 'signup' | 'reset'

export default function Account() {
  const { user, configured, ready } = useLearning()
  const entryUser = useRef(user?.id)
  const [returnTo, setReturnTo] = useState('/dashboard')
  const [mode, setMode] = useState<Mode>('signin')
  const [recovery, setRecovery] = useState(false)
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setReturnTo(safeReturnPath(params.get('returnTo')))
    setRecovery(params.get('recovery') === '1')
    if (params.get('mode') === 'signup') setMode('signup')
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (ready && user && !entryUser.current && params.has('returnTo') && params.get('recovery') !== '1') router.replace(safeReturnPath(params.get('returnTo')))
  }, [ready, user, router])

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
        const { error: failure } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/account?recovery=1&returnTo=${encodeURIComponent(returnTo)}` })
        if (failure) throw failure
        setSent(true)
        return
      }
      const credentials = { email, password }
      const { data, error: failure } = mode === 'signin'
        ? await supabase.auth.signInWithPassword(credentials)
        : await supabase.auth.signUp({ ...credentials, options: { emailRedirectTo: `${window.location.origin}/account?returnTo=${encodeURIComponent(returnTo)}` } })
      if (failure) throw failure
      if (mode === 'signup' && data.user?.identities?.length === 0) { setError('This email may already have an account. Sign in or choose Forgot password.'); return }
      if (data.session) router.push(returnTo)
      else setSent(true)
    } catch (failure) {
      setError(accountError(failure, !navigator.onLine))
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
      router.replace(`/account?returnTo=${encodeURIComponent(returnTo)}`)
    } catch (failure) {
      setError(accountError(failure, !navigator.onLine))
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

  if (!ready && !recovery) return <section className="account-panel account-loading" role="status"><h1>Getting your account ready…</h1></section>

  if (recovery) return <section className="account-panel">
    <h1>Choose a new password.</h1>
    {!ready ? <p role="status">Preparing your secure reset…</p> : user ? <form onSubmit={updatePassword}>
      <label htmlFor="new-password">New password</label>
      <input id="new-password" name="password" type="password" autoComplete="new-password" minLength={8} required disabled={busy} />
      <p className="field-note">Use at least 8 characters.</p>
      <button className="button primary" type="submit" disabled={busy}>{busy ? 'Updating…' : 'Update password'}<ArrowRight size={18} /></button>
    </form> : <><p>This reset link is invalid or has expired.</p><button className="text-link" onClick={() => { setRecovery(false); changeMode('reset'); router.replace(`/account?returnTo=${encodeURIComponent(returnTo)}`) }}>Request another link</button></>}
    {error && <p className="feedback error" role="alert">{error}</p>}
  </section>

  return <section className="account-panel">
    <h1>{user ? 'Your account.' : mode === 'signup' ? 'Create your account.' : mode === 'reset' ? 'Reset your password.' : 'Welcome back.'}</h1>
    {user ? <>
      <p className="account-email">Signed in as {user.email}</p>
      <p>Your completed lessons and progress are saved to this account.</p>
      {message && <p className="feedback success" role="status">{message}</p>}
      <Link className="button primary" href={returnTo}>Continue learning<ArrowRight size={18} /></Link>
      <button className="text-link" disabled={busy} onClick={signOut}>{busy ? 'Signing out…' : 'Sign out'}</button>
    </> : !configured ? <>
      <p>Account access is unavailable right now. Please check back soon.</p>
      <Link className="text-link" href="/">Back to home</Link>
    </> : sent ? <div className="account-success" role="status">
      <h2>Check your email.</h2>
      <p>{mode === 'reset' ? 'Open the password reset link we sent you.' : 'Open the confirmation link, then return to sign in.'}</p>
      <button className="text-link" onClick={() => changeMode('signin')}><ArrowLeft size={16} />Back to sign in</button>
    </div> : <>
      {mode !== 'reset' && <div className="account-tabs" role="tablist" aria-label="Sign in or create an account">
        <button type="button" role="tab" aria-selected={mode === 'signin'} className={mode === 'signin' ? 'active' : ''} disabled={busy} onClick={() => changeMode('signin')}>Sign in</button>
        <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'active' : ''} disabled={busy} onClick={() => changeMode('signup')}>Create account</button>
      </div>}
      <p className="account-subcopy">{mode === 'signin' ? 'Sign in to resume your saved learning.' : mode === 'signup' ? 'Create an account to save your progress.' : 'Enter your email and we’ll send a secure reset link.'}</p>
      <form onSubmit={submit}>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required disabled={busy} />
        {mode !== 'reset' && <>
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} minLength={mode === 'signup' ? 8 : undefined} required disabled={busy} />
          {mode === 'signup' && <p className="field-note">Use at least 8 characters.</p>}
        </>}
        {mode === 'signin' && <button type="button" className="text-link account-helper" disabled={busy} onClick={() => changeMode('reset')}>Forgot password?</button>}
        <button className="button primary" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send reset link'}<ArrowRight size={18} /></button>
      </form>
      {mode === 'reset' && <button className="text-link" disabled={busy} onClick={() => changeMode('signin')}><ArrowLeft size={16} />Back to sign in</button>}
    </>}
    {error && <p className="feedback error" role="alert">{error}</p>}
  </section>
}
