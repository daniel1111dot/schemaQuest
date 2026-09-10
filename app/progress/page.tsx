'use client'
import Link from 'next/link'
import { ArrowRight, Check, Sparkle } from '@phosphor-icons/react'
import { useLearning } from '@/components/learning-provider'
import { earnedXp, nextLesson } from '@/lib/progression'
import { lessons } from '@/lib/curriculum'

export default function ProgressPage() {
  const { progress, user } = useLearning()
  const next = nextLesson(progress)
  const completedLessons = lessons.filter((lesson) => progress.completed.includes(lesson.id))
  return <><section className="page-heading"><div><p className="eyebrow">Your progress</p><h1>What you’ve learned.</h1><p>{user ? 'Your learning record is saved to your account.' : 'This learning record is saved on this device.'}</p></div></section><section className="stat-grid compact-stats" aria-label="Learning progress"><div><Sparkle size={23} weight="fill" /><strong>{earnedXp(progress)}</strong><span>XP earned</span></div><div><strong>{progress.completed.length}<small> / {lessons.length}</small></strong><span>Concepts completed</span></div></section><section className="evidence-section"><div className="section-heading"><div><p className="eyebrow">Learning evidence</p><h2>{completedLessons.length ? 'Concepts you can revisit' : 'Your first concept is waiting'}</h2></div></div>{completedLessons.length ? <ol className="evidence-list">{completedLessons.map((lesson) => <li key={lesson.id}><Check size={20} weight="bold" /><div><h3>{lesson.title}</h3><p>{lesson.objective}</p></div><Link className="text-link" href={`/learn/${lesson.id}`}>Review <ArrowRight size={16} /></Link></li>)}</ol> : <div className="empty-evidence"><p>Complete a lesson to build your learning record.</p></div>}</section><div className="progress-next"><div><strong>{next ? 'Ready for another small step?' : 'Foundation preview complete.'}</strong><p>{next ? next.title : 'You can review any completed concept from the learning path.'}</p></div><Link className="button primary" href={next ? `/learn/${next.id}` : '/learn'}>{next ? 'Continue learning' : 'Open learning path'}<ArrowRight size={18} /></Link></div></>
}
