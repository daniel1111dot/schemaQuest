import { readFile } from 'node:fs/promises'
import { createClient } from '@supabase/supabase-js'
import { randomUUID } from 'node:crypto'
import { correctMatchingAnswer, correctSqlAnswer, lessons, MATCHING_SEPARATOR } from '../lib/curriculum.ts'

const envText = await readFile(new URL('../.env.local', import.meta.url), 'utf8')
const env = Object.fromEntries(envText.trim().split('\n').map((line) => {
  const separator = line.indexOf('=')
  return [line.slice(0, separator), line.slice(separator + 1)]
}))
const secret = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || !secret) {
  throw new Error('Set SUPABASE_SERVICE_ROLE_KEY to run hosted verification. Never commit this server-only value.')
}

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, secret, { auth: { persistSession: false } })
const identities = [0, 1].map((index) => ({
  email: `schemaquest-check-${Date.now()}-${index}@example.invalid`,
  password: `Verify-${randomUUID()}-aA1!`,
}))
const users = []

function assert(value, message) {
  if (!value) throw new Error(message)
}
function client() {
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } })
}
function correctAnswerFor(exercise) {
  if (exercise.kind === 'matching') return correctMatchingAnswer(exercise)
  if (exercise.kind === 'er-construction') return exercise.correctCardinality
  if (exercise.kind === 'sql-query') return correctSqlAnswer(exercise)
  return exercise.answer
}
async function apply(learner, action, lessonId, extra = {}) {
  return learner.rpc('learning_apply', { p_action: action, p_lesson_id: lessonId, p_exercise_id: null, p_answer: null, p_request_id: null, ...extra })
}
async function answer(learner, lessonId, exerciseId, answerValue, requestId = randomUUID()) {
  return apply(learner, 'answer', lessonId, { p_exercise_id: exerciseId, p_answer: answerValue, p_request_id: requestId })
}
async function solveExercise(learner, lessonId, exercise) {
  const { data, error } = await answer(learner, lessonId, exercise.id, correctAnswerFor(exercise))
  if (error) throw error
  assert(data.attempts.some((item) => item.exerciseId === exercise.id && item.correct), `Expected a correct attempt for ${exercise.id}.`)
  return data
}
async function solveLesson(learner, lesson) {
  let response = await apply(learner, 'open', lesson.id)
  if (response.error) throw response.error
  for (const exercise of lesson.exercises) await solveExercise(learner, lesson.id, exercise)
  response = await apply(learner, 'complete', lesson.id)
  if (response.error) throw response.error
  assert(response.data.completed.includes(lesson.id), `${lesson.id} should be complete once every exercise is answered correctly.`)
  return response.data
}

try {
  for (const identity of identities) {
    const { data, error } = await admin.auth.admin.createUser({ ...identity, email_confirm: true })
    if (error) throw error
    users.push(data.user)
  }

  const learnerA = client()
  const learnerB = client()
  for (const [learner, identity] of [[learnerA, identities[0]], [learnerB, identities[1]]]) {
    const { error } = await learner.auth.signInWithPassword(identity)
    if (error) throw error
  }

  const [firstLesson, secondLesson] = lessons

  let response = await learnerA.rpc('learning_snapshot')
  if (response.error) throw response.error
  assert(response.data.completed.length === 0 && response.data.attempts.length === 0, 'A new account must start empty.')

  const denied = await learnerA.from('attempts').insert({
    request_id: randomUUID(), user_id: users[0].id, lesson_id: firstLesson.id, exercise_id: firstLesson.exercises[0].id,
    answer: correctAnswerFor(firstLesson.exercises[0]), is_correct: true,
  })
  assert(denied.error, 'Direct attempt insertion must be denied.')

  const locked = await apply(learnerA, 'open', secondLesson.id)
  assert(locked.error, 'The prerequisite must be enforced before a later lesson can be opened.')

  response = await apply(learnerA, 'open', firstLesson.id)
  if (response.error) throw response.error

  const firstExercise = firstLesson.exercises[0]
  const wrongOption = firstExercise.options.find((option) => option.id !== firstExercise.answer).id
  const wrongId = randomUUID()
  response = await answer(learnerA, firstLesson.id, firstExercise.id, wrongOption, wrongId)
  if (response.error) throw response.error
  assert(response.data.attempts.at(-1).correct === false, 'A wrong answer must be recorded as incorrect.')

  const earlyComplete = await apply(learnerA, 'complete', firstLesson.id)
  assert(earlyComplete.error, 'Completion must be refused until every exercise in the lesson is answered correctly.')

  const correctId = randomUUID()
  response = await answer(learnerA, firstLesson.id, firstExercise.id, correctAnswerFor(firstExercise), correctId)
  if (response.error) throw response.error
  const attemptCount = response.data.attempts.length
  response = await answer(learnerA, firstLesson.id, firstExercise.id, correctAnswerFor(firstExercise), correctId)
  if (response.error) throw response.error
  assert(response.data.attempts.length === attemptCount, 'Retrying the same request with the same answer must not duplicate the attempt.')
  const reused = await answer(learnerA, firstLesson.id, firstExercise.id, wrongOption, correctId)
  assert(reused.error, 'A request ID must not be reusable for a different answer.')

  for (const exercise of firstLesson.exercises.slice(1)) await solveExercise(learnerA, firstLesson.id, exercise)
  response = await apply(learnerA, 'complete', firstLesson.id)
  if (response.error) throw response.error
  response = await apply(learnerA, 'complete', firstLesson.id)
  if (response.error) throw response.error
  assert(response.data.completed.length === 1, 'A repeated completion request must not duplicate the completed lesson.')

  // The matching exercise format: a malformed submission (wrong number of paired
  // values) is rejected outright, while a validly-shaped but wrong permutation is
  // merely recorded as incorrect — mirroring how a multiple-choice exercise treats
  // an unrecognized option id versus a recognized-but-wrong one.
  const matchingExercise = secondLesson.exercises.find((exercise) => exercise.kind === 'matching')
  if (matchingExercise) {
    const openSecond = await apply(learnerA, 'open', secondLesson.id)
    if (openSecond.error) throw openSecond.error
    const malformed = matchingExercise.pairs.slice(1).map((pair) => pair.right).join(MATCHING_SEPARATOR)
    const malformedResult = await answer(learnerA, secondLesson.id, matchingExercise.id, malformed)
    assert(malformedResult.error, 'A malformed matching submission must be rejected.')
    const scrambled = [...matchingExercise.pairs].reverse().map((pair) => pair.right).join(MATCHING_SEPARATOR)
    if (scrambled !== correctMatchingAnswer(matchingExercise)) {
      const scrambledResult = await answer(learnerA, secondLesson.id, matchingExercise.id, scrambled)
      if (scrambledResult.error) throw scrambledResult.error
      assert(scrambledResult.data.attempts.at(-1).correct === false, 'A validly-shaped but wrong matching permutation must be recorded as incorrect, not rejected.')
    }
  }

  // Walk the full prerequisite chain end to end: every remaining lesson stays locked
  // until its predecessor completes, and every exercise format (including matching)
  // resolves correctly across every module.
  for (let i = 1; i < lessons.length; i++) {
    const lesson = lessons[i]
    const following = lessons[i + 1]
    if (following) {
      const stillLocked = await apply(learnerA, 'open', following.id)
      assert(stillLocked.error, `${following.id} must remain locked until ${lesson.id} is complete.`)
    }
    await solveLesson(learnerA, lesson)
  }

  const finalSnapshot = await learnerA.rpc('learning_snapshot')
  if (finalSnapshot.error) throw finalSnapshot.error
  assert(finalSnapshot.data.completed.length === lessons.length, 'Every lesson should be complete after solving the full curriculum.')

  const secondSnapshot = await learnerB.rpc('learning_snapshot')
  if (secondSnapshot.error) throw secondSnapshot.error
  assert(secondSnapshot.data.completed.length === 0 && secondSnapshot.data.attempts.length === 0, 'Accounts must have isolated progress.')
  const secondAttempts = await learnerB.from('attempts').select('id')
  if (secondAttempts.error) throw secondAttempts.error
  assert(secondAttempts.data.length === 0, 'Row-level security must hide another account’s attempts.')

  console.log(`Verified hosted auth, direct-write denial, answer validation (choice and matching), retry/completion idempotency, the full ${lessons.length}-lesson prerequisite chain, and two-account isolation.`)
} finally {
  for (const user of users) await admin.auth.admin.deleteUser(user.id)
}
