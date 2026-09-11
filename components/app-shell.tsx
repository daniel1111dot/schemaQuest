'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ChartLineUp, House, Path, SignIn, UserCircle } from '@phosphor-icons/react'
import { useEffect, type ReactNode } from 'react'
import { useLearning } from './learning-provider'

const navigation = [
  { href: '/dashboard', label: 'Home', icon: House },
  { href: '/learn', label: 'Learn', icon: Path },
  { href: '/progress', label: 'Progress', icon: ChartLineUp },
]

function Brand({ href = '/' }: { href?: string }) {
  return <Link href={href} className="brand" aria-label="SchemaQuest home"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><span>SchemaQuest</span></Link>
}

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname()
  const router = useRouter()
  const { user, ready, error, reload } = useLearning()
  const landing = path === '/'
  const account = path === '/account'
  const lessonRoute = path.startsWith('/learn/')
  const gated = !landing && !account
  const authorized = !gated || !!user

  useEffect(() => {
    if (gated && ready && !user) router.replace(`/account?returnTo=${encodeURIComponent(path)}`)
  }, [gated, ready, user, path, router])

  return <div className={landing ? 'site-shell marketing-shell' : `site-shell product-shell ${lessonRoute ? 'focused-lesson' : ''}`}>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className={landing ? 'site-header marketing-header' : 'site-header product-header'}>
      <Brand href={landing ? '/' : '/dashboard'} />
      {landing ? <>
        <nav className="marketing-nav" aria-label="Landing navigation"><a href="#how-it-works">How it works</a><a href="#curriculum">Curriculum</a><a href="#why-schemaquest">Why SchemaQuest</a></nav>
        <div className="header-actions">{user ? <Link className="button ink compact" href="/dashboard">Continue learning</Link> : <><Link className="header-link" href="/account"><SignIn size={18} />Sign in</Link><Link className="button ink compact" href="/account?mode=signup">Start learning</Link></>}</div>
      </> : <>
        <nav className="desktop-nav" aria-label="Main navigation">{navigation.map(({ href, label }) => <Link key={href} href={href} aria-current={path === href || (href === '/learn' && path.startsWith('/learn/')) ? 'page' : undefined}>{label}</Link>)}</nav>
        <Link href={`/account?returnTo=${encodeURIComponent(path)}`} className="account-link" aria-label={user ? 'Your account' : 'Account access'}><UserCircle size={22} /><span>{user ? 'Account' : 'Sign in'}</span></Link>
      </>}
    </header>
    <main id="main" className={landing ? 'marketing-main' : 'main-content'} tabIndex={-1}>
      {landing ? children : !ready && !account ? <div className="load-state" role={error ? 'alert' : 'status'}><h1>{error ? 'Let’s reconnect.' : 'Getting your path ready…'}</h1><p>{error ?? 'Loading your lessons and progress.'}</p>{error && <button className="button primary" onClick={reload}>Try again</button>}</div>
        : !authorized ? <div className="load-state" role="status"><h1>Sign in required.</h1><p>Redirecting you to sign in…</p></div>
        : <>{error && <div className="feedback error" role="alert">{error}</div>}{children}</>}
    </main>
    {!landing && <nav className="mobile-nav" aria-label="Mobile navigation">{navigation.map(({ href, label, icon: Icon }) => { const current = path === href || (href === '/learn' && path.startsWith('/learn/')); return <Link key={href} href={href} aria-current={current ? 'page' : undefined}><Icon size={21} weight={current ? 'fill' : 'regular'} />{label}</Link> })}</nav>}
  </div>
}
