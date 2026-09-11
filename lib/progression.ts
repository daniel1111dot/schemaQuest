import { getLesson, lessons } from './curriculum'

export type Attempt = { id: string; lessonId: string; exerciseId: string; answer: string; correct: boolean; createdAt: string }
// Bumped from 1: attempts now carry exerciseId, since a lesson can hold several exercises.
export type Progress = { version: 2; completed: string[]; attempts: Attempt[]; lastLessonId: string | null }
export type LearningEvent =
  | { type: 'open'; lessonId: string }
  | { type: 'answer'; lessonId: string; exerciseId: string; answer: string; requestId: string }
  | { type: 'complete'; lessonId: string }

export const sqlPreviewEnabled = process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_SQL_PREVIEW === 'true'

export function emptyProgress(): Progress { return { version: 2, completed: [], attempts: [], lastLessonId: null } }
export function isUnlocked(progress: Progress, lessonId: string) {
  const lesson = getLesson(lessonId)
  if (sqlPreviewEnabled && (lesson.moduleId === 'sql-basics' || lesson.moduleId === 'sql-relationships')) return true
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
