'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { emptyProgress, sqlPreviewEnabled, type LearningEvent, type Progress } from '@/lib/progression'
import { getSupabase } from '@/lib/supabase'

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
    const activeUser = sqlPreviewEnabled ? null : nextUser
    userRef.current = activeUser
    setUser(activeUser)
    setProgress(emptyProgress())
    setError(null)
    setActionError(null)
    if (!supabase || !activeUser) { setReady(true); return }
    setReady(false)
    try {
      const { data, error: failure } = await supabase.rpc('learning_snapshot')
      if (failure) throw failure
      if (generation !== epoch.current) return
      setProgress(data as Progress)
      setReady(true)
    } catch {
      if (generation === epoch.current) setError('Your saved progress could not be loaded. Check your connection and try again.')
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

  async function act(event: LearningEvent) {
    if (!ready || !supabase || !userRef.current || acting.current) return null
    acting.current = true
    setBusy(true)
    setActionError(null)
    const generation = epoch.current
    try {
      const { data, error: failure } = await supabase.rpc('learning_apply', {
        p_action: event.type, p_lesson_id: event.lessonId,
        p_exercise_id: event.type === 'answer' ? event.exerciseId : null,
        p_answer: event.type === 'answer' ? event.answer : null,
        p_request_id: event.type === 'answer' ? event.requestId : null,
      })
      if (failure) throw failure
      if (generation !== epoch.current) return null
      setProgress(data as Progress)
      return data as Progress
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
