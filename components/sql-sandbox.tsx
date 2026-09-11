'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowCounterClockwise, Play } from '@phosphor-icons/react'
import { Compartment, EditorState } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
import { sql } from '@codemirror/lang-sql'
import { basicSetup } from 'codemirror'
import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js'
import { canonicalizeSqlResult, type SqlQueryExercise } from '@/lib/curriculum'
import { SQL_SANDBOX_SEED } from '@/lib/sql-sandbox-schema'

// Shared across every instance on the page — the ~650KB wasm binary and its JS glue
// only need to load once per visit, regardless of how many SQL exercises are viewed.
let sqlJsPromise: Promise<SqlJsStatic> | null = null
function loadSqlJs() {
  if (!sqlJsPromise) sqlJsPromise = initSqlJs({ locateFile: () => '/sql-wasm.wasm' })
  return sqlJsPromise
}

type Result = { columns: string[]; rows: string[][] }

export function SqlSandboxQuestion({ exercise, disabled, onRun, storageKey, guestStorageKey }: {
  guestStorageKey: string
  storageKey: string
  exercise: SqlQueryExercise
  disabled: boolean
  onRun: (canonicalAnswer: string) => void
}) {
  const editorHost = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const readOnly = useRef(new Compartment())
  const db = useRef<Database | null>(null)
  const [ready, setReady] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [queryError, setQueryError] = useState<string | null>(null)

  const runRef = useRef(() => {})

  function seed(SQL: SqlJsStatic) {
    db.current?.close()
    const instance = new SQL.Database()
    instance.run(SQL_SANDBOX_SEED)
    db.current = instance
  }

  useEffect(() => {
    let cancelled = false
    loadSqlJs().then((SQL) => {
      if (cancelled) return
      seed(SQL)
      setReady(true)
    }).catch(() => { if (!cancelled) setLoadError('The SQL sandbox could not load. Check your connection, then reload the page.') })
    return () => { cancelled = true; db.current?.close() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!ready || !editorHost.current || view.current) return
    let draft = exercise.starterQuery
    try { draft = sessionStorage.getItem(storageKey) ?? sessionStorage.getItem(guestStorageKey) ?? draft } catch {}
    view.current = new EditorView({
      parent: editorHost.current,
      state: EditorState.create({
        doc: draft,
        extensions: [
          EditorView.contentAttributes.of({ 'aria-label': 'SQL query editor', 'aria-describedby': `${exercise.id}-prompt ${exercise.id}-help` }),
          EditorView.updateListener.of((update) => { if (update.docChanged) { try { sessionStorage.setItem(storageKey, update.state.doc.toString()) } catch {} } }),
          basicSetup, sql(), readOnly.current.of([EditorState.readOnly.of(disabled), EditorView.contentAttributes.of({ 'aria-readonly': String(disabled) })]),
          keymap.of([{ key: 'Mod-Enter', run: () => { runRef.current(); return true } }]),
        ],
      }),
    })
    return () => { view.current?.destroy(); view.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

  useEffect(() => {
    view.current?.dispatch({ effects: readOnly.current.reconfigure([EditorState.readOnly.of(disabled), EditorView.contentAttributes.of({ 'aria-readonly': String(disabled) })]) })
  }, [disabled])

  function runQuery() {
    if (disabled || !db.current || !view.current) return
    const queryText = view.current.state.doc.toString()
    try {
      const [output] = db.current.exec(queryText)
      const rows = (output?.values ?? []).map((row) => row.map((cell) => (cell === null ? 'NULL' : String(cell))))
      setResult({ columns: output?.columns ?? [], rows })
      setQueryError(null)
      onRun(canonicalizeSqlResult(rows, exercise.orderMatters))
    } catch (error) {
      setResult(null)
      setQueryError(error instanceof Error ? error.message : 'That query could not run.')
    }
  }

  runRef.current = runQuery

  function reset() {
    if (disabled) return
    loadSqlJs().then(seed)
    view.current?.dispatch({ changes: { from: 0, to: view.current.state.doc.length, insert: exercise.starterQuery } })
    setResult(null)
    setQueryError(null)
  }

  return <div className="question sql-question">
    <p id={`${exercise.id}-prompt`} className="er-prompt">{exercise.prompt}</p>
    {loadError ? <div className="inline-save-error" role="alert">{loadError}</div> : <>
      <div className="sql-editor" ref={editorHost} />
      <p id={`${exercise.id}-help`} className="field-note">Cmd/Ctrl + Enter runs your query. Press Escape, then Tab to leave the editor.</p>
      <div className="sql-controls">
        <button type="button" className="button primary sql-run" disabled={disabled || !ready} onClick={runQuery}><Play size={16} weight="fill" /> Run query</button>
        <button type="button" className="text-link sql-reset" disabled={disabled || !ready} onClick={reset}><ArrowCounterClockwise size={16} /> Reset</button>
      </div>
      {queryError && <div className="sql-error" role="alert"><strong>That query didn’t run.</strong><p>{queryError}</p></div>}
      {result && <p role="status">Query returned {result.rows.length} rows.</p>}
      {result && <div className="example-table sql-result" role="region" aria-label="Query result" tabIndex={0}>
        <table><thead><tr>{result.columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead>
          <tbody>{result.rows.length === 0 ? <tr><td colSpan={Math.max(result.columns.length, 1)}>No rows returned.</td></tr> : result.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>}
    </>}
  </div>
}
