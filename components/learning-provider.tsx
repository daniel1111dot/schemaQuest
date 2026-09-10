'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { applyEvent, emptyProgress, parseProgress, type LearningEvent, type Progress } from '@/lib/progression'
import { getSupabase } from '@/lib/supabase'

const DEMO_KEY = 'schemaquest.demo.v2'
type LearningContext = {
  progress: Progress; user: User | null; ready: boolean; busy: boolean
  error: string | null; actionError: string | null; configured: boolean; reload: () => void
  clearActionError: () => void
  act: (event: LearningEvent) => Promise<Progress | null>
}
const Context = createContext<LearningContext | null>(null)

export function LearningProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(emptyProgress)
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const epoch = useRef(0)
  const acting = useRef(false)
  const userRef = useRef<User | null>(null)
  const supabase = getSupabase()

  const load = useCallback(async (nextUser: User | null) => {
    const generation = ++epoch.current
    userRef.current = nextUser
    setUser(nextUser)
    setProgress(emptyProgress())
    setReady(false)
    setError(null)
    setActionError(null)
    try {
      let state: Progress
      if (supabase && nextUser) {
        const { data, error: failure } = await supabase.rpc('learning_snapshot')
        if (failure) throw failure
        state = data as Progress
      } else state = parseProgress(localStorage.getItem(DEMO_KEY))
      if (generation !== epoch.current) return
      setProgress(state)
      setReady(true)
    } catch {
      if (generation === epoch.current) setError(nextUser ? 'Your saved progress could not be loaded. Check your connection and try again.' : 'Your local demo could not be loaded. Check that this browser allows site storage, then try again. Existing saved data has not been replaced.')
    }
  }, [supabase])

  useEffect(() => {
    if (!supabase) { void load(null); return }
    // Avoid database calls inside the auth callback's lock.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION' || session?.user.id !== userRef.current?.id) {
        queueMicrotask(() => { void load(session?.user ?? null) })
      }
    })
    return () => { ++epoch.current; subscription.unsubscribe() }
  }, [load, supabase])

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (!userRef.current && event.key === DEMO_KEY && !acting.current) void load(null)
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [load])

  async function act(event: LearningEvent) {
    if (!ready || acting.current) return null
    acting.current = true
    setBusy(true)
    setActionError(null)
    const generation = epoch.current
    try {
      let state: Progress
      if (supabase && userRef.current) {
        const { data, error: failure } = await supabase.rpc('learning_apply', {
          p_action: event.type, p_lesson_id: event.lessonId,
          p_exercise_id: event.type === 'answer' ? event.exerciseId : null,
          p_answer: event.type === 'answer' ? event.answer : null,
          p_request_id: event.type === 'answer' ? event.requestId : null,
        })
        if (failure) throw failure
        state = data as Progress
      } else {
        const save = () => {
          const updated = applyEvent(parseProgress(localStorage.getItem(DEMO_KEY)), event)
          localStorage.setItem(DEMO_KEY, JSON.stringify(updated))
          return updated
        }
        state = navigator.locks ? await navigator.locks.request(DEMO_KEY, save) : save()
      }
      if (generation !== epoch.current) return null
      setProgress(state)
      return state
    } catch {
      if (generation === epoch.current) setActionError('We could not save that change. Your work is still here—try again.')
      return null
    } finally {
      acting.current = false
      setBusy(false)
    }
  }

  return <Context.Provider value={{ progress, user, ready, busy, error, actionError, configured: !!supabase, reload: () => { void load(userRef.current) }, clearActionError: () => setActionError(null), act }}>{children}</Context.Provider>
}

export function useLearning() {
  const value = useContext(Context)
  if (!value) throw new Error('LearningProvider is missing')
  return value
}
