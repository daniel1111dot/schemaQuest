'use client'

import Link from 'next/link'
import { ArrowRight, Clock, Sparkle, Table } from '@phosphor-icons/react'
import { useLearning } from '@/components/learning-provider'
import { earnedXp, nextLesson } from '@/lib/progression'
import { lessons, modules } from '@/lib/curriculum'

export default function Dashboard() {
  const { progress } = useLearning()
  const next = nextLesson(progress)
  const started = !!progress.lastLessonId || progress.attempts.length > 0
  const percent = Math.round((progress.completed.length / lessons.length) * 100)
  const currentModule = modules.find((module) => module.id === next?.moduleId)
  return <>
    <section className="dashboard-heading"><div><p className="eyebrow">Your learning space</p><h1>{!next ? 'Foundations complete.' : started ? 'Welcome back.' : 'Let’s make data click.'}</h1><p>{next ? 'One small concept is enough for today.' : 'Review anytime, or explore what comes next.'}</p></div><div className="xp-pill"><Sparkle size={18} weight="fill" /><strong>{earnedXp(progress)}</strong><span>XP</span></div></section>
    <section className="dashboard-grid">
      <article className="next-card"><div className="next-card-copy"><span className="card-label">{next ? started ? 'Continue' : 'Start here' : 'Path complete'}</span><p>{currentModule?.title ?? 'Available curriculum'}</p><h2>{next?.title ?? 'A strong first foundation'}</h2><p>{next?.description ?? 'You can identify records, fields, data types, and the keys that connect tables.'}</p><Link className="button ink next-action" href={next ? `/learn/${next.id}` : '/progress'}>{next ? started ? 'Continue lesson' : 'Start lesson' : 'View what you learned'}<ArrowRight size={18} /></Link><span className="next-meta"><Clock size={15} />{next?.duration ?? 'Review anytime'}</span></div><div className="mini-schema" aria-hidden="true"><span className="mini-table"><Table size={17} weight="bold" />books</span><i /><span className="mini-row"><b>101</b> The River Journey</span><span className="mini-row"><b>102</b> A Map of Stars</span></div></article>
      <aside className="progress-tile"><div><span className="card-label">Learning progress</span><strong>{percent}%</strong></div><progress max={lessons.length} value={progress.completed.length} aria-label="Available lesson completion" /><p>{progress.completed.length} of {lessons.length} lessons complete</p><Link href="/progress" className="text-link">View progress <ArrowRight size={16} /></Link></aside>
    </section>
    <div className="dashboard-secondary"><p>Want to see the full curriculum?</p><Link className="text-link" href="/learn">Open learning path <ArrowRight size={16} /></Link></div>
  </>
}
