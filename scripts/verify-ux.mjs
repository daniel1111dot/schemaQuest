import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'

const cache = new Map()
function load(name) {
  if (cache.has(name)) return cache.get(name)
  const source = readFileSync(new URL(`../lib/${name}.ts`, import.meta.url), 'utf8')
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
  const context = { exports: {}, process: { env: { NODE_ENV: 'test' } }, require: (path) => load(path.replace('./', '')) }
  vm.runInNewContext(output, context)
  cache.set(name, context.exports)
  return context.exports
}
const { lessons } = load('curriculum')
const { safeReturnPath, accountError } = load('account-access')
for (const lesson of lessons) {
  assert.equal(safeReturnPath(`/learn/${lesson.id}`), `/learn/${lesson.id}`)
  assert(lesson.sections.length >= 2 && lesson.sections.length <= 3)
  assert.equal(lesson.sections[0].start, 0)
  const indices = lesson.sections.flatMap((section, index) => {
    const end = lesson.sections[index + 1]?.start ?? lesson.blocks.length
    assert(end > section.start)
    return Array.from({ length: end - section.start }, (_, i) => i + section.start)
  })
  assert.equal(indices.length, lesson.blocks.length)
  assert.equal(new Set(indices).size, lesson.blocks.length)
}
for (const input of [null, '', '//evil.test', 'https://evil.test', '/\\evil.test', '/learn/unknown', '/learn/../account', '/dashboard?returnTo=https://evil.test', '/%2f%2fevil.test', '/dashboard\n']) assert.equal(safeReturnPath(input), '/dashboard')
for (const code of ['invalid_credentials', 'email_not_confirmed', 'email_exists', 'otp_expired', 'weak_password', 'over_request_rate_limit']) assert.notEqual(accountError({ code }), accountError({ code: 'unknown' }))
assert.match(accountError({}, true), /offline/)
assert(!accountError(new Error('secret server detail')).includes('secret'))
console.log('UX verification passed: sections preserve every block, safe return routes, and recovery messages.')
