// One-off content-authoring tool: computes each SQL exercise's exact expected result
// by actually running its reference query against the shared seed dataset, so the
// shipped `expectedResult` in lib/curriculum.ts and the migration's `correct_answer`
// are never hand-typed (and can never silently drift from what the query really returns).
// Run with: node scripts/generate-sql-answers.mjs
import initSqlJs from 'sql.js'
import { SQL_SANDBOX_SEED } from '../lib/sql-sandbox-schema.ts'

const exercises = [
  {
    id: 'select-title-and-year',
    query: 'SELECT title, publication_year FROM books;',
    orderMatters: false,
  },
  {
    id: 'where-member-loans',
    query: "SELECT loan_id, due_date FROM loans WHERE member_id = 'M101';",
    orderMatters: false,
  },
  {
    id: 'order-loans-by-due-date',
    query: 'SELECT loan_id, due_date FROM loans ORDER BY due_date;',
    orderMatters: true,
  },
  {
    id: 'filter-and-order-member-loans',
    query: "SELECT loan_id, due_date FROM loans WHERE member_id = 'M101' ORDER BY due_date DESC;",
    orderMatters: true,
  },
  {
    id: 'join-loans-and-books',
    query: 'SELECT loan_id, title FROM loans JOIN books ON loans.book_id = books.book_id;',
    orderMatters: false,
  },
  {
    id: 'join-and-filter-member',
    query: "SELECT loan_id, title FROM loans JOIN books ON loans.book_id = books.book_id WHERE loans.member_id = 'M101';",
    orderMatters: false,
  },
  {
    id: 'join-loans-and-members',
    query: 'SELECT loan_id, name FROM loans JOIN members ON loans.member_id = members.member_id;',
    orderMatters: false,
  },
  {
    id: 'join-three-tables',
    query: 'SELECT loan_id, name, title FROM loans JOIN members ON loans.member_id = members.member_id JOIN books ON loans.book_id = books.book_id ORDER BY loan_id;',
    orderMatters: true,
  },
]

const CELL_SEPARATOR = '␟'
const ROW_SEPARATOR = '␞'
function canonicalize(rows, orderMatters) {
  const rowStrings = rows.map((row) => row.join(CELL_SEPARATOR))
  return (orderMatters ? rowStrings : [...rowStrings].sort()).join(ROW_SEPARATOR)
}

const SQL = await initSqlJs()
const db = new SQL.Database()
db.run(SQL_SANDBOX_SEED)

for (const exercise of exercises) {
  const [result] = db.exec(exercise.query)
  const rows = (result?.values ?? []).map((row) => row.map((cell) => String(cell)))
  console.log(`\n${exercise.id}`)
  console.log('  reference query:', exercise.query)
  console.log('  expectedResult:', JSON.stringify(rows))
  console.log('  correct_answer (canonical):', JSON.stringify(canonicalize(rows, exercise.orderMatters)))
}
