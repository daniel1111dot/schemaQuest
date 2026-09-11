'use client'

import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowCounterClockwise, CaretDown, Check, Lightbulb, LockKey, X } from '@phosphor-icons/react'
import { decodeMatchingAnswer, encodeMatchingAnswer, modules, type Lesson, type LessonBlock } from '@/lib/curriculum'
import { isUnlocked, nextLesson, type Attempt } from '@/lib/progression'
import { ErConstructionQuestion } from './er-canvas'
import { useLearning } from './learning-provider'

// Lazy-loaded: sql.js's wasm binary and CodeMirror should never load outside a SQL lesson.
const SqlSandboxQuestion = dynamic(() => import('./sql-sandbox').then((mod) => mod.SqlSandboxQuestion), {
  ssr: false,
  loading: () => <p className="sql-loading">Loading the SQL sandbox…</p>,
})

function shuffled<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function TableBlock({ block }: { block: Extract<LessonBlock, { type: 'table' }> }) {
  return <div className="example-table" role="region" aria-label={block.caption} tabIndex={0}>
    <table><caption>{block.caption}</caption><thead><tr>{block.columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead>
      <tbody>{block.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table>
  </div>
}

function TipBlock({ block }: { block: Extract<LessonBlock, { type: 'tip' }> }) {
  return <details className="lesson-tip">
    <summary><span className="tip-summary"><Lightbulb size={20} /><span><small>Optional tip</small><strong>{block.title}</strong></span></span><CaretDown className="tip-caret" size={18} /></summary>
    <p>{block.content}</p>
  </details>
}

export function LessonPlayer({ lesson }: { lesson: Lesson }) {
  const { progress, act, busy, user, actionError, clearActionError } = useLearning()
  const [step, setStep] = useState<'learn' | 'check' | 'complete'>('learn')
  const [sectionIndex, setSectionIndex] = useState(0)
  const [referenceOpen, setReferenceOpen] = useState(false)
  const [exerciseIndex, setExerciseIndex] = useState(0)
  const [selected, setSelected] = useState('')
  const [matchSelections, setMatchSelections] = useState<Record<string, string>>({})
  const [connected, setConnected] = useState(false)
  const [feedback, setFeedback] = useState<Attempt | null>(null)
  const [submission, setSubmission] = useState<{ id: string; answer: string } | null>(null)
  const [wasReview, setWasReview] = useState(false)
  const [failedAction, setFailedAction] = useState<'open' | 'answer' | 'complete' | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const opened = useRef(false)
  const [draftReady, setDraftReady] = useState(false)
  const draftKey = `schemaquest.lesson.${user?.id ?? 'guest'}.${lesson.id}`
  const section = lesson.sections[sectionIndex]
  const sectionBlocks = lesson.blocks.slice(section.start, lesson.sections[sectionIndex + 1]?.start)
  const complete = progress.completed.includes(lesson.id)
  const unlocked = isUnlocked(progress, lesson.id)
  const next = nextLesson(progress)
  const exercise = lesson.exercises[exerciseIndex]
  const isLastExercise = exerciseIndex === lesson.exercises.length - 1
  const selectedOption = !exercise.kind || exercise.kind === 'choice' ? exercise.options.find((option) => option.id === feedback?.answer) : undefined
  const feedbackMessage = selectedOption?.feedback ?? exercise.explanation
  const matchOptions = useMemo(() => exercise.kind === 'matching' ? shuffled(exercise.pairs.map((pair) => pair.right)) : [], [exercise])
  const choiceOptions = useMemo(() => !exercise.kind || exercise.kind === 'choice' ? shuffled(exercise.options) : [], [exercise])
  const canSubmit = exercise.kind === 'matching' ? exercise.pairs.every((pair) => matchSelections[pair.id])
    : exercise.kind === 'er-construction' ? connected && !!selected
    : !!selected
  const referenceTables = useMemo(() => lesson.blocks.filter((block): block is Extract<LessonBlock, { type: 'table' }> => block.type === 'table'), [lesson])

  useEffect(() => {
    try {
      const draft = JSON.parse(sessionStorage.getItem(draftKey) ?? sessionStorage.getItem(`schemaquest.lesson.guest.${lesson.id}`) ?? 'null')
      if (draft) {
        if (Number.isInteger(draft.sectionIndex) && lesson.sections[draft.sectionIndex]) setSectionIndex(draft.sectionIndex)
        if (Number.isInteger(draft.exerciseIndex) && lesson.exercises[draft.exerciseIndex]) setExerciseIndex(draft.exerciseIndex)
        if (draft.step === 'learn' || draft.step === 'check') setStep(draft.step)
        if (typeof draft.selected === 'string') setSelected(draft.selected)
        if (draft.matchSelections && typeof draft.matchSelections === 'object') setMatchSelections(draft.matchSelections)
        setConnected(draft.connected === true)
        setReferenceOpen(draft.referenceOpen === true)
      }
    } catch { /* Storage is optional; learning remains available. */ }
    setDraftReady(true)
  }, [draftKey, lesson])
  useEffect(() => {
    if (!draftReady) return
    try {
      if (step === 'complete') sessionStorage.removeItem(draftKey)
      else sessionStorage.setItem(draftKey, JSON.stringify({ step, sectionIndex, exerciseIndex, selected, matchSelections, connected, referenceOpen }))
    } catch { /* Browser storage may be unavailable. */ }
  }, [draftKey, draftReady, step, sectionIndex, exerciseIndex, selected, matchSelections, connected, referenceOpen])

  useEffect(() => { heading.current?.focus(); window.scrollTo({ top: 0, behavior: 'instant' }) }, [step, exerciseIndex, sectionIndex])
  useEffect(() => {
    if (!unlocked || opened.current) return
    opened.current = true
    void (async () => {
      if (!await act({ type: 'open', lessonId: lesson.id })) setFailedAction('open')
    })()
  }, [act, lesson.id, unlocked])

  useEffect(() => {
    document.documentElement.dataset.lessonComplete = String(step === 'complete')
    return () => { delete document.documentElement.dataset.lessonComplete }
  }, [step])

  if (!unlocked) return <section className="load-state"><LockKey size={30} /><h1>One step at a time.</h1><p>Complete the previous lesson to unlock {lesson.title}.</p><Link className="button primary" href="/learn">Back to your path</Link></section>

  function loadExercise(index: number) {
    const target = lesson.exercises[index]
    const latest = progress.attempts.filter((attempt) => attempt.exerciseId === target.id).at(-1)
    if (!complete && latest) {
      setSelected(latest.answer)
      setMatchSelections(target.kind === 'matching' ? decodeMatchingAnswer(target, latest.answer) : {})
      setConnected(target.kind === 'er-construction')
      setFeedback(latest)
    } else {
      setSelected('')
      setMatchSelections({})
      setConnected(false)
      setFeedback(null)
    }
    setSubmission(null)
  }
  function startCheck() {
    clearActionError()
    setFailedAction(null)
    setWasReview(complete)
    const firstUnsolved = lesson.exercises.findIndex((item) => !progress.attempts.some((attempt) => attempt.exerciseId === item.id && attempt.correct))
    const startIndex = complete || firstUnsolved === -1 ? 0 : firstUnsolved
    setExerciseIndex(startIndex)
    loadExercise(startIndex)
    setStep('check')
  }
  async function checkAnswer(directAnswer?: string) {
    const answer = directAnswer ?? (exercise.kind === 'matching' ? encodeMatchingAnswer(exercise, matchSelections) : selected)
    const pending = submission ?? { id: crypto.randomUUID(), answer }
    setSubmission(pending)
    const state = await act({ type: 'answer', lessonId: lesson.id, exerciseId: exercise.id, answer: pending.answer, requestId: pending.id })
    if (state) { setFeedback(state.attempts.find((attempt) => attempt.id === pending.id) ?? null); setSubmission(null); setFailedAction(null) }
    else setFailedAction('answer')
  }
  async function finish() {
    if (await act({ type: 'complete', lessonId: lesson.id })) { setFailedAction(null); setStep('complete') }
    else setFailedAction('complete')
  }
  function nextQuestion() {
    const target = exerciseIndex + 1
    setExerciseIndex(target)
    loadExercise(target)
    setFailedAction(null)
  }
  function retryExercise() {
    setFeedback(null)
    if (exercise.kind !== 'matching') setSelected('')
  }

  async function retryOpen() {
    if (await act({ type: 'open', lessonId: lesson.id })) setFailedAction(null)
  }

  return <article className="lesson-player">
    <div className="lesson-top"><Link className="text-link" href="/learn"><ArrowLeft size={17} /> Learning path</Link><span>{complete ? 'Review' : modules.find((module) => module.id === lesson.moduleId)?.title} · {lesson.duration}</span></div>
    <div className="step-progress"><span>{step === 'learn' ? 'Step 1 of 2 · Learn' : step === 'check' ? 'Step 2 of 2 · Check' : 'Lesson complete'}</span><div className="step-indicator" role="progressbar" aria-valuemin={1} aria-valuemax={2} aria-valuenow={step === 'learn' ? 1 : 2} aria-label="Lesson progress"><span className="filled" /><span className={step !== 'learn' ? 'filled' : ''} /></div></div>
    {failedAction === 'open' && actionError && <div className="inline-save-error" role="alert"><span>{actionError} Resume tracking is not updated yet.</span><button className="text-link" disabled={busy} onClick={retryOpen}>{busy ? 'Saving…' : 'Retry save'}</button></div>}
    {step === 'learn' && <>
      <header className="lesson-heading"><p className="eyebrow">Section {sectionIndex + 1} of {lesson.sections.length} · {section.title}</p><h1 ref={heading} tabIndex={-1}>{lesson.title}</h1><p className="objective"><strong>Your goal</strong>{lesson.objective}</p></header>
      <div className="lesson-blocks">{sectionBlocks.map((block, index) => block.type === 'text' ? <p key={index}>{block.content}</p> : block.type === 'callout' ? <aside key={index} className={sectionBlocks.findIndex((item) => item.type === 'callout') === index ? "concept-callout" : "supporting-concept"}><Lightbulb size={23} /><div><h2>{block.title}</h2><p>{block.content}</p></div></aside> : block.type === 'tip' ? <TipBlock key={index} block={block} /> : block.type === 'list' ? <div key={index} className="concept-list"><h2>{block.title}</h2><ul>{block.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}</ul></div> : <TableBlock key={index} block={block} />)}</div>
      <div className="lesson-actions"><button className="text-link" disabled={sectionIndex === 0} onClick={() => setSectionIndex(sectionIndex - 1)}><ArrowLeft size={16} aria-hidden="true" />Back</button><button className={`button primary ${sectionIndex < lesson.sections.length - 1 ? 'lesson-continue' : ''}`} disabled={busy} onClick={() => sectionIndex < lesson.sections.length - 1 ? setSectionIndex(sectionIndex + 1) : startCheck()}>{sectionIndex < lesson.sections.length - 1 ? 'Continue' : 'Try a quick check'}<ArrowRight size={18} /></button></div>
    </>}
    {step === 'check' && <>
      <header className="lesson-heading"><p className="eyebrow">02 · Put it into practice</p><h1 ref={heading} tabIndex={-1}>Let’s try it.</h1><p>Answer each question to connect the idea to an example.</p></header>
      {lesson.exercises.length > 1 && <div className="question-progress"><span>Question {exerciseIndex + 1} of {lesson.exercises.length}</span><div className="step-indicator" role="progressbar" aria-valuemin={1} aria-valuemax={lesson.exercises.length} aria-valuenow={exerciseIndex + 1} aria-label="Question progress">{lesson.exercises.map((_, index) => <span key={index} className={index <= exerciseIndex ? 'filled' : ''} />)}</div></div>}
      {referenceTables.length > 0 && <details className="reference-tables" open={referenceOpen} onToggle={(event) => setReferenceOpen(event.currentTarget.open)}><summary>Reference data · {referenceOpen ? 'Hide' : 'Show schema and rows'}</summary>{referenceTables.map((block, index) => <details key={index} className="reference-table"><summary>{block.caption}<small>{block.columns.join(', ')} · Show rows</small></summary><TableBlock block={block} /></details>)}</details>}
      {exercise.kind === 'matching' ? <fieldset className="question matching-question" disabled={busy || !!feedback || !!submission}><legend>{exercise.prompt}</legend><div className="matching-grid">{exercise.pairs.map((pair) => {
        const rowCorrect = feedback ? decodeMatchingAnswer(exercise, feedback.answer)[pair.id] === pair.right : null
        return <div key={pair.id} className={`matching-row ${rowCorrect === true ? 'correct' : rowCorrect === false ? 'incorrect' : ''}`}>
          <span className="matching-left">{pair.left}</span>
          <select value={matchSelections[pair.id] ?? ''} aria-label={`Match for ${pair.left}`} onChange={(event) => setMatchSelections((prevState) => ({ ...prevState, [pair.id]: event.target.value }))}>
            <option value="" disabled>Choose a match</option>
            {matchOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          {rowCorrect !== null && (rowCorrect ? <Check size={18} weight="bold" aria-label="Correct" /> : <X size={18} weight="bold" aria-label="Incorrect" />)}
        </div>
      })}</div></fieldset> : exercise.kind === 'er-construction' ? <ErConstructionQuestion key={exercise.id} exercise={exercise} connected={connected} onConnectedChange={setConnected} selected={selected} onSelect={setSelected} disabled={busy || !!feedback || !!submission} /> : exercise.kind === 'sql-query' ? <SqlSandboxQuestion key={exercise.id} exercise={exercise} storageKey={`${draftKey}.${exercise.id}`} guestStorageKey={`schemaquest.lesson.guest.${lesson.id}.${exercise.id}`} disabled={busy || !!feedback || !!submission} onRun={(answer) => { void checkAnswer(answer) }} /> : <fieldset className="question" disabled={busy || !!feedback || !!submission}><legend>{exercise.prompt}</legend><div className="answer-options">{choiceOptions.map((option, index) => <label key={option.id} className={`answer-option ${selected === option.id ? 'selected' : ''}`}><input type="radio" name={exercise.id} value={option.id} checked={selected === option.id} onChange={() => setSelected(option.id)} /><span className="option-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span><span>{option.label}</span></label>)}</div></fieldset>}
      {feedback && <div className={`feedback ${feedback.correct ? 'success' : 'try-again'}`} role="status"><div className="feedback-title">{feedback.correct ? <Check size={22} /> : <Lightbulb size={22} />}<h2>{feedback.correct ? 'That’s right.' : 'Not quite. Let’s look again.'}</h2></div><p>{feedbackMessage}</p>{!feedback.correct && feedbackMessage !== exercise.explanation && <p className="feedback-rule">Remember: {exercise.explanation}</p>}</div>}
      {failedAction !== 'open' && actionError && <div className="inline-save-error" role="alert">{actionError}</div>}
      <div className="lesson-actions"><button className="text-link" disabled={busy || !!submission} onClick={() => setStep('learn')}><ArrowLeft size={16} /> Explanation</button>{!feedback ? (exercise.kind === 'sql-query' ? submission && <button className="button primary" disabled={busy} onClick={() => checkAnswer()}>{busy ? 'Saving answer…' : 'Retry saving answer'}</button> : <button className="button primary" disabled={!canSubmit || busy} onClick={() => checkAnswer()}>{busy ? 'Saving answer…' : submission ? 'Retry saving answer' : 'Check answer'}</button>) : feedback.correct ? isLastExercise ? <button className="button primary" disabled={busy} onClick={finish}>{busy ? 'Saving completion…' : wasReview ? 'Finish review' : 'Complete lesson'}<ArrowRight size={18} /></button> : <button className="button primary" onClick={nextQuestion}>Next question<ArrowRight size={18} /></button> : <button className="button primary" onClick={retryExercise}><ArrowCounterClockwise size={17} />Try again</button>}</div>
    </>}
    {step === 'complete' && <section className={`completion ${!next || next.moduleId !== lesson.moduleId ? 'milestone' : 'ordinary-completion'}`} role="status"><div className="completion-mark"><Check size={30} /></div><p className="eyebrow">{wasReview ? 'Review complete' : !next ? 'Foundation path complete' : next.moduleId !== lesson.moduleId ? 'Module complete' : 'Lesson complete'}</p><h1 ref={heading} tabIndex={-1}>{lesson.title}</h1><p><strong>{wasReview ? 'Reviewed · XP unchanged' : `+${lesson.xp} XP`}</strong> · Saved to your account</p>{!next && <p>You’ve completed the SchemaQuest foundation path. Revisit any concept when you need it.</p>}<Link className="button primary" href={next ? `/learn/${next.id}` : '/learn'}>{next ? `Continue · ${next.title}` : 'Review the learning path'}<ArrowRight size={18} /></Link><Link className="text-link" href="/progress">See your progress</Link></section>}
  </article>
}
