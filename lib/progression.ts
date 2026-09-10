import { correctMatchingAnswer, correctSqlAnswer, getLesson, lessons, MATCHING_SEPARATOR } from './curriculum'

export type Attempt = { id: string; lessonId: string; exerciseId: string; answer: string; correct: boolean; createdAt: string }
// Bumped from 1: attempts now carry exerciseId, since a lesson can hold several exercises.
export type Progress = { version: 2; completed: string[]; attempts: Attempt[]; lastLessonId: string | null }
export type LearningEvent =
  | { type: 'open'; lessonId: string }
  | { type: 'answer'; lessonId: string; exerciseId: string; answer: string; requestId: string }
  | { type: 'complete'; lessonId: string }

export function emptyProgress(): Progress { return { version: 2, completed: [], attempts: [], lastLessonId: null } }
export function isUnlocked(progress: Progress, lessonId: string) {
  const lesson = getLesson(lessonId)
  return !lesson.prerequisite || progress.completed.includes(lesson.prerequisite)
}
export function earnedXp(progress: Progress) {
  return lessons.filter((lesson) => progress.completed.includes(lesson.id)).reduce((sum, lesson) => sum + lesson.xp, 0)
}
export function nextLesson(progress: Progress) {
  const last = lessons.find((lesson) => lesson.id === progress.lastLessonId)
  if (last && !progress.completed.includes(last.id) && isUnlocked(progress, last.id)) return last
  return lessons.find((lesson) => !progress.completed.includes(lesson.id) && isUnlocked(progress, lesson.id))
}
export function isLessonSolved(progress: Progress, lessonId: string) {
  const lesson = getLesson(lessonId)
  return lesson.exercises.every((exercise) => progress.attempts.some((attempt) => attempt.exerciseId === exercise.id && attempt.correct))
}
export function applyEvent(progress: Progress, event: LearningEvent, now = new Date().toISOString()): Progress {
  const lesson = getLesson(event.lessonId)
  if (!isUnlocked(progress, lesson.id)) throw new Error('Complete the previous lesson first.')
  if (event.type === 'open') return { ...progress, lastLessonId: lesson.id }
  if (event.type === 'answer') {
    const exercise = lesson.exercises.find((item) => item.id === event.exerciseId)
    if (!exercise) throw new Error('This exercise is not available.')
    const correctAnswer = exercise.kind === 'matching' ? correctMatchingAnswer(exercise)
      : exercise.kind === 'er-construction' ? exercise.correctCardinality
      : exercise.kind === 'sql-query' ? correctSqlAnswer(exercise)
      : exercise.answer
    if (exercise.kind === 'matching') {
      const rightValues = new Set(exercise.pairs.map((pair) => pair.right))
      const submitted = event.answer.split(MATCHING_SEPARATOR)
      if (submitted.length !== exercise.pairs.length || submitted.some((value) => !rightValues.has(value))) throw new Error('Choose one of the available answers.')
    } else if (exercise.kind === 'er-construction') {
      if (!exercise.cardinalityOptions.includes(event.answer)) throw new Error('Choose one of the available answers.')
    } else if (exercise.kind === 'sql-query') {
      if (!event.answer) throw new Error('Run a query that returns a result before submitting.')
    } else if (!exercise.options.some((option) => option.id === event.answer)) throw new Error('Choose one of the available answers.')
    const existing = progress.attempts.find((attempt) => attempt.id === event.requestId)
    if (existing) {
      if (existing.lessonId !== lesson.id || existing.exerciseId !== exercise.id || existing.answer !== event.answer) throw new Error('This submission has already been used.')
      return progress
    }
    return { ...progress, lastLessonId: lesson.id, attempts: [...progress.attempts, { id: event.requestId, lessonId: lesson.id, exerciseId: exercise.id, answer: event.answer, correct: event.answer === correctAnswer, createdAt: now }] }
  }
  if (progress.completed.includes(lesson.id)) return progress
  if (!isLessonSolved(progress, lesson.id)) throw new Error('Answer every question correctly before completing the lesson.')
  return { ...progress, completed: [...progress.completed, lesson.id], lastLessonId: lesson.id }
}

// Local demo data is untrusted and versioned. Never use it to award account XP.
export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress()
  const value = JSON.parse(raw) as Progress
  if (value.version !== 2 || !Array.isArray(value.completed) || !Array.isArray(value.attempts) || !(value.lastLessonId === null || typeof value.lastLessonId === 'string')) throw new Error('The saved demo cannot be read. Your saved data has not been replaced.')
  let result = emptyProgress()
  for (const attempt of value.attempts) {
    if (!attempt || typeof attempt.id !== 'string' || typeof attempt.exerciseId !== 'string' || typeof attempt.createdAt !== 'string') throw new Error('The saved demo contains an invalid attempt.')
    // Replay in lesson order below, so earlier completions unlock later attempts.
    getLesson(attempt.lessonId)
  }
  for (const lesson of lessons) {
    for (const attempt of value.attempts.filter((item) => item.lessonId === lesson.id)) {
      result = applyEvent(result, { type: 'answer', lessonId: lesson.id, exerciseId: attempt.exerciseId, answer: attempt.answer, requestId: attempt.id }, attempt.createdAt)
    }
    if (value.completed.includes(lesson.id)) result = applyEvent(result, { type: 'complete', lessonId: lesson.id })
  }
  if (value.completed.some((id) => !lessons.some((lesson) => lesson.id === id))) throw new Error('The saved demo contains an unavailable lesson.')
  if (value.lastLessonId) result = applyEvent(result, { type: 'open', lessonId: value.lastLessonId })
  return result
}
