'use client'
import Link from 'next/link'
import { useState } from 'react'
import { LessonPath } from '@/components/lesson-path'
import { useLearning } from '@/components/learning-provider'
import { lessons, modules } from '@/lib/curriculum'
import { nextLesson } from '@/lib/progression'

export default function Learn() {
  const { progress } = useLearning()
  const next = nextLesson(progress)
  const [expanded, setExpanded] = useState<string | null>(next?.moduleId ?? null)
  return <><section className="page-heading compact-heading"><div><p className="eyebrow">The learning path</p><h1>Your foundation path.</h1></div></section>
    {next && <Link className="button primary path-continue" href={`/learn/${next.id}`}>Continue · {next.title}</Link>}
    <div className="module-accordion">{modules.map((module) => {
      const items = lessons.filter((lesson) => lesson.moduleId === module.id)
      const count = items.filter((lesson) => progress.completed.includes(lesson.id)).length
      return <section className="module-summary" key={module.id}><h2><button aria-expanded={expanded === module.id} aria-controls={`module-${module.id}`} onClick={() => setExpanded(expanded === module.id ? null : module.id)}><span>{module.title}<small>{count}/{items.length} complete · {count === items.length ? 'Complete' : next?.moduleId === module.id ? 'Current module' : 'Upcoming'}</small></span><span aria-hidden="true">{expanded === module.id ? '−' : '+'}</span></button></h2><div id={`module-${module.id}`} hidden={expanded !== module.id}><p>{module.description}</p><LessonPath moduleId={module.id} /></div></section>
    })}</div></>
}
