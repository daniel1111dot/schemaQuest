import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'

const source = readFileSync(new URL('../lib/curriculum.ts', import.meta.url), 'utf8')
const output = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText
const sandbox = { exports: {} }
vm.runInNewContext(output, sandbox)

const { lessons, modules } = sandbox.exports
const words = (value) => value.trim().split(/\s+/).filter(Boolean).length
const lessonWords = (lesson) => lesson.blocks.reduce((total, block) => {
  if (block.type === 'table') return total + words(block.caption) + block.columns.reduce((sum, cell) => sum + words(cell), 0) + block.rows.flat().reduce((sum, cell) => sum + words(cell), 0)
  if (block.type === 'list') return total + words(block.title) + block.items.reduce((sum, item) => sum + words(item), 0)
  return total + words(block.type === 'callout' ? `${block.title} ${block.content}` : block.content)
}, 0)

const failures = []
const lessonIds = lessons.map((lesson) => lesson.id)
const exerciseIds = lessons.flatMap((lesson) => lesson.exercises.map((exercise) => exercise.id))
if (new Set(lessonIds).size !== lessonIds.length) failures.push('Lesson IDs must be unique.')
if (new Set(exerciseIds).size !== exerciseIds.length) failures.push('Exercise IDs must be unique.')

for (const module of modules) {
  const moduleLessons = lessons.filter((lesson) => lesson.moduleId === module.id)
  console.log(`\n${module.title}`)
  for (const lesson of moduleLessons) {
    const kinds = lesson.exercises.reduce((counts, exercise) => {
      const kind = exercise.kind ?? 'choice'
      counts[kind] = (counts[kind] ?? 0) + 1
      return counts
    }, {})
    const teachingWords = lessonWords(lesson)
    const handsOn = lesson.exercises.every((exercise) => exercise.kind === 'er-construction' || exercise.kind === 'sql-query')
    if (handsOn && lesson.exercises.length < 4) failures.push(`${lesson.id} needs at least four hands-on exercises.`)
    if (!handsOn && lesson.exercises.length < 5) failures.push(`${lesson.id} needs at least five short exercises.`)
    if (handsOn && teachingWords < 180) failures.push(`${lesson.id} needs at least 180 teaching words.`)
    if (!handsOn && (teachingWords < 240 || teachingWords > 400)) failures.push(`${lesson.id} should stay between 240 and 400 teaching words.`)
    console.log(`- ${lesson.id}: ${teachingWords} teaching words, ${lesson.blocks.length} blocks, ${lesson.exercises.length} exercises (${Object.entries(kinds).map(([kind, count]) => `${count} ${kind}`).join(', ')})`)
    if (process.argv.includes('--details')) {
      for (const block of lesson.blocks) {
        const label = block.type === 'table' ? block.caption : block.type === 'list' || block.type === 'callout' || block.type === 'tip' ? block.title : block.content
        console.log(`  [${block.type}] ${label}`)
      }
      for (const exercise of lesson.exercises) console.log(`  [exercise:${exercise.kind ?? 'choice'}] ${exercise.id} — ${exercise.prompt}`)
    }
  }
}

if (failures.length) {
  console.error(`\nCurriculum audit failed:\n${failures.map((failure) => `- ${failure}`).join('\n')}`)
  process.exitCode = 1
} else {
  console.log('\nCurriculum audit passed.')
}
