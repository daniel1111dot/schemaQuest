'use client'
import Link from 'next/link'
import { ArrowRight, Check, LockKey } from '@phosphor-icons/react'
import { lessons } from '@/lib/curriculum'
import { isUnlocked } from '@/lib/progression'
import { useLearning } from './learning-provider'

export function LessonPath({ moduleId }: { moduleId?: string }) {
  const { progress } = useLearning()
  const visibleLessons = moduleId ? lessons.filter((lesson) => lesson.moduleId === moduleId) : lessons
  return <ol className="lesson-path">{visibleLessons.map((lesson) => {
    const index = lessons.findIndex((item) => item.id === lesson.id)
    const complete = progress.completed.includes(lesson.id)
    const unlocked = isUnlocked(progress, lesson.id)
    return <li key={lesson.id} className={`path-item ${complete ? 'complete' : unlocked ? 'available' : 'locked'}`}><span className="path-node" aria-hidden="true">{complete ? <Check size={20} weight="bold" /> : unlocked ? `0${index + 1}` : <LockKey size={18} />}</span><div className="path-copy"><div className="path-title"><h3>{lesson.title}</h3><span className="status-label">{complete ? 'Complete' : unlocked ? progress.lastLessonId === lesson.id ? 'In progress' : 'Available' : 'Locked'}</span></div><p>{unlocked ? lesson.description : `Complete “${lessons.find((item) => item.id === lesson.prerequisite)?.title}” to unlock.`}</p><span className="path-meta">{lesson.duration} · {lesson.xp} XP</span></div>{unlocked && <Link className="path-action" href={`/learn/${lesson.id}`} aria-label={`${complete ? 'Review' : 'Open'} ${lesson.title}`}><span>{complete ? 'Review' : 'Open'}</span><ArrowRight size={18} /></Link>}</li>
  })}</ol>
}
