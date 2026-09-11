export type LessonBlock =
  | { type: 'text'; content: string }
  | { type: 'callout'; title: string; content: string }
  | { type: 'tip'; title: string; content: string }
  | { type: 'list'; title: string; items: string[] }
  | { type: 'table'; caption: string; columns: string[]; rows: string[][] }

export type ChoiceExercise = {
  kind?: 'choice'
  id: string
  prompt: string
  options: { id: string; label: string; feedback: string }[]
  answer: string
  explanation: string
}

export type MatchingPair = { id: string; left: string; right: string }
export type MatchingExercise = {
  kind: 'matching'
  id: string
  prompt: string
  pairs: MatchingPair[]
  explanation: string
}

export type ErEntity = { id: string; name: string; attributes: string[] }
export type ErConstructionExercise = {
  kind: 'er-construction'
  id: string
  prompt: string
  entities: [ErEntity, ErEntity]
  cardinalityOptions: string[]
  correctCardinality: string
  explanation: string
}

export type SqlQueryExercise = {
  kind: 'sql-query'
  id: string
  prompt: string
  starterQuery: string
  orderMatters: boolean
  expectedResult: string[][]
  explanation: string
}

export type Exercise = ChoiceExercise | MatchingExercise | ErConstructionExercise | SqlQueryExercise

// A matching exercise's submitted answer is encoded as each pair's chosen right-hand
// value, in pairs[] order, joined by this separator — so it fits the same answer/attempt
// storage (a single text value) used for choice exercises, client and server side alike.
export const MATCHING_SEPARATOR = '␟'
export function correctMatchingAnswer(exercise: MatchingExercise) {
  return exercise.pairs.map((pair) => pair.right).join(MATCHING_SEPARATOR)
}
export function encodeMatchingAnswer(exercise: MatchingExercise, selections: Record<string, string>) {
  return exercise.pairs.map((pair) => selections[pair.id] ?? '').join(MATCHING_SEPARATOR)
}
export function decodeMatchingAnswer(exercise: MatchingExercise, answer: string): Record<string, string> {
  const parts = answer.split(MATCHING_SEPARATOR)
  return Object.fromEntries(exercise.pairs.map((pair, index) => [pair.id, parts[index] ?? '']))
}

// A SQL exercise's answer is the query's result rows, canonicalized to a single string —
// cell values only (not column names, since a learner may alias differently), sorted
// unless the exercise specifically tests ORDER BY. This keeps grading server-authoritative
// through the same answer/attempt columns every other exercise kind already uses, without
// ever running the learner's SQL anywhere but their own browser sandbox.
const SQL_ROW_SEPARATOR = '␞'
export function canonicalizeSqlResult(rows: string[][], orderMatters: boolean): string {
  const rowStrings = rows.map((row) => row.join(MATCHING_SEPARATOR))
  return (orderMatters ? rowStrings : [...rowStrings].sort()).join(SQL_ROW_SEPARATOR)
}
export function correctSqlAnswer(exercise: SqlQueryExercise) {
  return canonicalizeSqlResult(exercise.expectedResult, exercise.orderMatters)
}

export type Lesson = {
  id: string
  moduleId: string
  title: string
  description: string
  objective: string
  duration: string
  prerequisite: string | null
  xp: number
  sections: { title: string; start: number }[]
  blocks: LessonBlock[]
  exercises: Exercise[]
}

export type LearningModule = {
  id: string
  title: string
  description: string
}

export const modules: LearningModule[] = [
  { id: 'database-basics', title: 'Database Basics & Tables', description: 'Understand how relational data is organized and stored.' },
  { id: 'keys', title: 'Keys', description: 'Identify records reliably and connect related tables.' },
  { id: 'relationships', title: 'Relationships', description: 'Recognize how tables connect to one another, and why.' },
  { id: 'normalisation', title: 'Normalisation', description: 'Organize data to avoid duplication and its problems.' },
  { id: 'er-modelling', title: 'ER Modelling', description: 'Turn a relationship you understand into an entity-relationship diagram.' },
  { id: 'sql-basics', title: 'SQL Basics', description: 'Write real queries against a small practice dataset.' },
  { id: 'sql-relationships', title: 'SQL Relationships', description: 'Join related tables to answer a real question.' },
]

// Technical claims are source-checked in product/07_content-review-log.md.
// Subject-review approval remains an evaluation-release gate.
// Every lesson should carry five exercises (see product/05_delivery-backlog.md,
// "Content depth for future modules") except a lesson whose sole focus is a
// longer construction/query task (er-construction, sql-query) — those lean on
// fewer, richer exercises instead.
export const lessons: Lesson[] = [
  {
    id: 'tables-rows-columns', moduleId: 'database-basics', title: 'Tables, rows, and columns',
    description: 'Discover how a library organizes its books.',
    objective: 'Recognize a table, a record, and a field in a database.',
    duration: '8 min', prerequisite: null, xp: 20,
    sections: [{ title: 'The table', start: 0 }, { title: 'Read a record', start: 3 }, { title: 'Choose columns', start: 6 }],
    blocks: [
      { type: 'text', content: 'A database is an organized collection of data. A library can use one to keep track of its books, members, and loans. A relational database organizes that information into named tables. Each table focuses on one kind of thing or event, which makes the data easier to understand and connect.' },
      { type: 'text', content: 'The database is the larger collection; a table is one structure inside it. Our library database might contain a books table, a members table, and a loans table. Keeping these ideas separate will matter when we connect tables later.' },
      { type: 'table', caption: 'books · A small library collection', columns: ['book_id', 'title', 'publication_year'], rows: [['101', 'The River Journey', '2021'], ['102', 'A Map of Stars', '2019'], ['103', 'The Hidden Garden', '2023']] },
      { type: 'callout', title: 'One row. One record.', content: 'Each row is a record about one book. Each column is a field, such as title or publication_year. The table holds all three book records.' },
      { type: 'list', title: 'Read the table three ways', items: ['Across a row: collect every field that describes one book.', 'Down a column: compare the same field across all books.', 'At one cell: find one field value for one record, such as 2019 for book 102.'] },
      { type: 'text', content: 'Look at book 102. Its row tells us the title is A Map of Stars and its publication year is 2019. Reading down the title column gives us the title of every book.' },
      { type: 'text', content: 'The columns define the shape of every book record, while the number of rows can grow as books are added. Unless a query asks for a particular order, a relational database does not promise which row will appear first.' },
      { type: 'tip', title: 'Structure before appearance', content: 'A table may look like a spreadsheet, but its meaning comes from its defined columns and data rules. The screen can sort or filter rows differently without changing which fields belong to each record.' },
      { type: 'list', title: 'Before adding a new column', items: ['Ask whether the value describes the same kind of record as the rest of the table.', 'Give the column one clear meaning that applies to every row.', 'Store one value in each cell; lists of values usually belong in related rows or tables.'] },
    ],
    exercises: [
      {
        id: 'identify-record', prompt: 'In the books table, what does one row represent?',
        options: [
          { id: 'record', label: 'One book, with its ID, title, and publication year', feedback: 'Exactly. A row groups all the fields that describe one book record.' },
          { id: 'field', label: 'The titles of all the books', feedback: 'That describes the title column. A row runs across the table and groups the details for one book.' },
          { id: 'database', label: 'The entire library database', feedback: 'A database can contain several tables. This row is only one book record inside the books table.' },
        ],
        answer: 'record', explanation: 'A row is one record. Here, it contains the details of one book. A column holds one kind of information across all the books.',
      },
      {
        id: 'identify-column', prompt: 'You want to compare the publication year of every book. What should you read?',
        options: [
          { id: 'year-column', label: 'The publication_year column', feedback: 'Exactly. Reading down this column compares the same field across every book record.' },
          { id: 'book-row', label: 'Only the row for book 102', feedback: 'That row gives all fields for one book. Comparing every publication year requires the full publication_year column.' },
          { id: 'database', label: 'Every table in the database', feedback: 'The value you need is already organized in one column of the books table.' },
        ],
        answer: 'year-column', explanation: 'A column contains one kind of field across the table, making it the right direction for comparing that value between records.',
      },
      {
        id: 'identify-table', prompt: 'What best describes the books table as a whole?',
        options: [
          { id: 'named-structure', label: 'A named structure that holds every book record with the same set of fields', feedback: 'Exactly. A table groups records that share the same defined columns.' },
          { id: 'one-book', label: 'A single book’s details', feedback: 'That describes one row. The table holds every book record, not just one.' },
          { id: 'the-database', label: 'The entire library database', feedback: 'The database can hold several tables. books is only one of them.' },
        ],
        answer: 'named-structure', explanation: 'A table is a named structure inside the database, holding many records that share the same defined columns.',
      },
      {
        id: 'row-count-varies', prompt: 'Book 104 is added to the library collection. What changes about the books table?',
        options: [
          { id: 'more-rows', label: 'The table gains one more row', feedback: 'Exactly. A new record adds a row without changing the table’s columns.' },
          { id: 'more-columns', label: 'The table gains a new column', feedback: 'Adding a book record does not change the table’s defined columns.' },
          { id: 'new-table', label: 'A new table is created for book 104', feedback: 'New records join the existing table; they do not need a table of their own.' },
        ],
        answer: 'more-rows', explanation: 'Adding a record grows the number of rows. The set of columns stays the same for every book.',
      },
      {
        id: 'cell-vs-row', prompt: 'You look at just the value 2019 in book 102’s row. What does this single value represent?',
        options: [
          { id: 'one-field-value', label: 'One field’s value for one record — the publication_year of book 102', feedback: 'Exactly. A cell holds one field value for one record.' },
          { id: 'whole-row', label: 'Every field describing book 102', feedback: 'That is the whole row. This is a single value inside one cell.' },
          { id: 'whole-column', label: 'Every book’s publication year', feedback: 'Reading the full column would give every book’s year. This is only one cell.' },
        ],
        answer: 'one-field-value', explanation: 'A single cell holds one field’s value for one record: here, book 102’s publication_year.',
      },
    ],
  },
  {
    id: 'choosing-data-types', moduleId: 'database-basics', title: 'Give data the right type',
    description: 'Choose how a database should store each value.',
    objective: 'Distinguish text, whole numbers, and true-or-false values.',
    duration: '8 min', prerequisite: 'tables-rows-columns', xp: 20,
    sections: [{ title: 'Types and meaning', start: 0 }, { title: 'Choose a type', start: 3 }, { title: 'Types and rules', start: 5 }],
    blocks: [
      { type: 'text', content: 'A data type describes the kind of value a field can hold. Choosing a suitable type helps a database store consistent data and work with it correctly.' },
      { type: 'table', caption: 'Four fields in our books table', columns: ['Field', 'Example value', 'Data type'], rows: [['title', 'A Map of Stars', 'Text'], ['publication_year', '2019', 'Integer'], ['is_available', 'true', 'Boolean'], ['added_on', '2026-09-09', 'Date']] },
      { type: 'callout', title: 'Match the type to the meaning', content: 'Text stores words and other characters. An integer stores a whole number. A Boolean stores true or false, such as whether a book is available.' },
      { type: 'text', content: 'Not every value made of digits is a quantity. A phone number is usually stored as text so that a leading zero or a + sign is preserved. Think about what the value means and how it will be used.' },
      { type: 'list', title: 'Ask before choosing a type', items: ['What values should this field accept?', 'Will learners calculate with it, compare it, or only display it?', 'Does it represent a two-state fact, a calendar date, a whole number, or text?', 'Would formatting characters or leading zeroes need to be preserved?'] },
      { type: 'callout', title: 'Type affects what the database can do', content: 'A suitable type helps reject unsuitable values and gives operations the right meaning. Numbers can be calculated, dates can be compared as dates, and Boolean values express two-state facts directly.' },
      { type: 'text', content: 'Type and requiredness are separate decisions. In SQL, a Boolean column can also contain null when its value is unknown, unless the schema adds a NOT NULL rule. For our library, is_available should be required so every book has a clear true-or-false state.' },
      { type: 'text', content: 'Choosing a type is therefore a small modelling decision: it records what a value means and helps the database protect that meaning. A clear schema makes later queries and validation easier to reason about.' },
      { type: 'tip', title: 'Choose from meaning, not appearance', content: 'Two values can look similar and need different types. 2026 may be a whole-number publication year, while “2026-09-10” is a calendar date. A code such as “00101” is text when its leading zero carries meaning.' },
    ],
    exercises: [
      {
        id: 'identify-boolean', prompt: 'The field is_available tells us whether a book can be borrowed. Which data type fits best?',
        options: [
          { id: 'text', label: 'Text — a word or a sequence of characters', feedback: 'Text could store the words “yes” and “no,” but a Boolean represents this two-state fact more clearly.' },
          { id: 'boolean', label: 'Boolean — true or false', feedback: 'Exactly. Availability has two states, so true or false expresses it directly.' },
          { id: 'integer', label: 'Integer — a whole number', feedback: 'An integer fits a count, such as copies available. This field asks only whether the book is available.' },
        ],
        answer: 'boolean', explanation: 'Boolean fits a true-or-false fact: the book is available, or it is not. An integer fits a count, and text fits a title.',
      },
      {
        id: 'identify-date', prompt: 'The field added_on stores the calendar day a book entered the catalogue. Which type fits best?',
        options: [
          { id: 'date', label: 'Date', feedback: 'Exactly. A date represents a calendar day and can be compared using date rules.' },
          { id: 'integer', label: 'Integer', feedback: 'A date contains several parts and follows calendar rules, so one whole number would not express it clearly.' },
          { id: 'boolean', label: 'Boolean', feedback: 'A Boolean expresses true or false. added_on needs to store a calendar day.' },
        ],
        answer: 'date', explanation: 'Use a date type for a calendar date such as 2026-09-09; its meaning and comparisons differ from ordinary text or integers.',
      },
      {
        id: 'identify-text', prompt: 'The title field stores values like “A Map of Stars.” Which data type fits best?',
        options: [
          { id: 'text-type', label: 'Text', feedback: 'Exactly. Text stores words and characters such as a book’s title.' },
          { id: 'integer-type', label: 'Integer', feedback: 'A title is made of words and characters, not a whole number.' },
          { id: 'boolean-type', label: 'Boolean', feedback: 'A title is not a true-or-false fact.' },
        ],
        answer: 'text-type', explanation: 'Text stores words and characters such as a book’s title.',
      },
      {
        id: 'phone-number-type', prompt: 'A member’s phone number is 0797000111, starting with a leading zero. Which type should store it?',
        options: [
          { id: 'text-phone', label: 'Text — so the leading zero is preserved', feedback: 'Exactly. Text keeps formatting such as a leading zero and is not treated as a quantity.' },
          { id: 'integer-phone', label: 'Integer — since it looks like a number', feedback: 'Storing it as an integer would drop the leading zero and allow unwanted arithmetic on it.' },
          { id: 'boolean-phone', label: 'Boolean', feedback: 'A phone number is not a two-state fact.' },
        ],
        answer: 'text-phone', explanation: 'A phone number is an identifier made of digits, not a quantity to calculate with, so text keeps formatting such as a leading zero.',
      },
      {
        id: 'type-and-required', prompt: 'The lesson distinguishes a field’s data type from whether it is required. Which statement is correct?',
        options: [
          { id: 'separate-decisions', label: 'A Boolean column can still allow null unless the schema adds a NOT NULL rule', feedback: 'Exactly. Data type and requiredness are separate decisions.' },
          { id: 'type-forces-required', label: 'Choosing Boolean automatically makes the field required', feedback: 'The data type alone does not require a value; a NOT NULL rule does.' },
          { id: 'no-null-ever', label: 'No data type can ever store a missing value', feedback: 'Most types can allow null unless the schema restricts it.' },
        ],
        answer: 'separate-decisions', explanation: 'Data type and requiredness are separate decisions. A NOT NULL rule, not the type itself, makes a value required.',
      },
      {
        kind: 'matching', id: 'match-field-to-type', prompt: 'Match each books field to the data type that fits it best.',
        pairs: [
          { id: 'title', left: 'title (for example, “A Map of Stars”)', right: 'Text' },
          { id: 'publication-year', left: 'publication_year (for example, 2019)', right: 'Integer' },
          { id: 'is-available', left: 'is_available (true or false)', right: 'Boolean' },
          { id: 'added-on', left: 'added_on (for example, 2026-09-09)', right: 'Date' },
        ],
        explanation: 'Match each field to the type that captures its meaning: words as text, a whole number as integer, a two-state fact as Boolean, and a calendar day as date.',
      },
    ],
  },
  {
    id: 'null-values', moduleId: 'database-basics', title: 'Handling missing information',
    description: 'See how a database represents a value that isn’t known yet.',
    objective: 'Explain what null means and why it differs from zero or empty text.',
    duration: '7 min', prerequisite: 'choosing-data-types', xp: 20,
    sections: [{ title: 'Missing values', start: 0 }, { title: 'Compare and require', start: 3 }, { title: 'Choose an honest value', start: 6 }],
    blocks: [
      { type: 'text', content: 'Not every field has a value yet. A loan that is still active has no return date. A member may not have given a phone number. A database needs a way to represent “this value is not known,” separate from any ordinary value such as zero or an empty word.' },
      { type: 'table', caption: 'loans · A field can be missing', columns: ['loan_id', 'book_id', 'returned_date'], rows: [['L501', '101', 'NULL'], ['L502', '103', '2026-09-15']] },
      { type: 'callout', title: 'Null means unknown, not zero or empty', content: 'Null is a special marker for a missing or not-yet-known value. It is not the same as the number 0, an empty piece of text, or the value false.' },
      { type: 'text', content: 'Because null is not an ordinary value, it does not behave like one in comparisons. SQL cannot test returned_date = null and get a useful answer, since null is unknown and is never considered equal to anything, including another null. Instead, a query asks whether the value IS NULL or IS NOT NULL.' },
      { type: 'list', title: 'Where null fits', items: ['An optional field, such as phone_number, can allow null until a value is provided.', 'A required field, such as a primary key, must never be null.', 'A schema adds a NOT NULL rule wherever a value should always be present.'] },
      { type: 'table', caption: 'Compare requiredness', columns: ['Field', 'Can be missing?', 'Why'], rows: [['member_id', 'No', 'It is the primary key and must identify every row.'], ['phone_number', 'Yes', 'A member may not have given one yet.'], ['returned_date', 'Yes', 'Unknown until the book comes back.']] },
      { type: 'tip', title: 'Null is different from a known zero', content: 'If a books table records available_copies as 0, that is a known count, not a missing value. Null should be reserved for “not known,” never used as a stand-in for a real zero.' },
      { type: 'text', content: 'This distinction matters for the next lesson. A primary key must identify every row, so it can never be null — one more reason member_id and book_id are dependable identifiers.' },
      { type: 'list', title: 'Choose the honest value', items: ['Use null when the value is unknown or does not apply yet.', 'Use 0 when a quantity is known to be zero.', 'Use empty text only when an intentionally blank text value has a real meaning.', 'Add NOT NULL when the record would be incomplete without the field.'] },
    ],
    exercises: [
      {
        id: 'meaning-of-null', prompt: 'In the loans table, what does a null value in returned_date mean?',
        options: [
          { id: 'not-yet-returned', label: 'The book has not been returned yet, so the value is unknown', feedback: 'Exactly. Null marks a value that is not known yet.' },
          { id: 'zero-days', label: 'The book was returned after zero days', feedback: 'Null is not the same as the number zero; it means the value is missing.' },
          { id: 'error', label: 'The database made an error storing the value', feedback: 'Null is a valid, intentional marker for missing information, not an error.' },
        ],
        answer: 'not-yet-returned', explanation: 'Null represents a value that is unknown or does not apply yet, not a numeric zero or an error.',
      },
      {
        id: 'null-vs-empty-string', prompt: 'A member’s phone_number field is null. How does this differ from storing an empty text value?',
        options: [
          { id: 'different-meaning', label: 'Null means no phone number is recorded; an empty value would mean an empty piece of text was deliberately stored', feedback: 'Exactly. Null and an empty value carry different meanings.' },
          { id: 'same-thing', label: 'They mean exactly the same thing', feedback: 'A database treats null and an empty text value as different values with different meanings.' },
          { id: 'null-is-invalid', label: 'Null is not a valid value in a text column', feedback: 'A text column can hold null unless the schema adds a NOT NULL rule.' },
        ],
        answer: 'different-meaning', explanation: 'Null marks missing information, while an empty value is still a known, empty value. Columns can allow both unless restricted.',
      },
      {
        id: 'comparing-null', prompt: 'You want to find loans where returned_date is still unknown. Which comparison works?',
        options: [
          { id: 'is-null', label: 'returned_date IS NULL', feedback: 'Exactly. IS NULL is the correct way to test for a missing value.' },
          { id: 'equals-null', label: 'returned_date = NULL', feedback: 'Null cannot be compared with =; this comparison never evaluates to true.' },
          { id: 'equals-empty', label: 'returned_date = \'\'', feedback: 'An empty value is a different, known value from a missing one.' },
        ],
        answer: 'is-null', explanation: 'Testing for a missing value requires IS NULL or IS NOT NULL, because null does not equal anything, including itself.',
      },
      {
        id: 'not-null-rule', prompt: 'Why must a primary key column disallow null values?',
        options: [
          { id: 'must-identify', label: 'Every row needs an identifying value, so a missing key could not identify a record', feedback: 'Exactly. A primary key must always be present to do its job.' },
          { id: 'saves-space', label: 'Null values take up more storage space', feedback: 'Storage is not the reason; identification is.' },
          { id: 'sorting', label: 'Null values would sort in the wrong order', feedback: 'Sort order is not the reason a primary key forbids null.' },
        ],
        answer: 'must-identify', explanation: 'A primary key must always identify its row, so the schema requires every key value to be present.',
      },
      {
        id: 'zero-vs-null', prompt: 'A book currently has zero available copies. Should this be stored as null or as 0?',
        options: [
          { id: 'zero', label: '0 — the count is known and it is zero', feedback: 'Exactly. Zero is a known value, not a missing one.' },
          { id: 'null-choice', label: 'Null — because there are no copies', feedback: 'Zero is a known, specific count. Null should be reserved for when the value is not known at all.' },
          { id: 'text-choice', label: 'The text “none”', feedback: 'Mixing a text label into a numeric field would break comparisons and calculations.' },
        ],
        answer: 'zero', explanation: 'Use 0 for a known count of zero. Reserve null for values that are genuinely unknown or not yet recorded.',
      },
    ],
  },
  {
    id: 'primary-keys', moduleId: 'keys', title: 'Identify every record',
    description: 'See how a primary key gives each row a reliable identity.',
    objective: 'Explain why a primary key must identify each row uniquely.',
    duration: '9 min', prerequisite: 'null-values', xp: 20,
    sections: [{ title: 'Identify a record', start: 0 }, { title: 'Choose an identifier', start: 3 }, { title: 'Keep keys stable', start: 6 }],
    blocks: [
      { type: 'text', content: 'A table can contain records that look similar. To update, connect, or retrieve one exact record, the database needs a reliable way to identify it.' },
      { type: 'table', caption: 'members · Each member has a unique member_id', columns: ['member_id', 'name', 'year_group'], rows: [['M101', 'Ada Okafor', '10'], ['M102', 'Sam Chen', '10'], ['M103', 'Ada Okafor', '11']] },
      { type: 'callout', title: 'A primary key identifies a row', content: 'A primary key is one column, or a group of columns, chosen to identify each row uniquely. Its value cannot be missing, and the same key value cannot appear in two rows.' },
      { type: 'text', content: 'Names are poor identifiers because two members can share one. Here, member_id stays unique even when names repeat. A table has one primary key constraint, although that key can combine more than one column.' },
      { type: 'table', caption: 'Compare possible identifiers', columns: ['Field', 'Can repeat?', 'Can change?', 'Good primary key?'], rows: [['member_id', 'No', 'Rarely', 'Yes'], ['name', 'Yes', 'Yes', 'No'], ['year_group', 'Yes', 'Yes', 'No']] },
      { type: 'list', title: 'Primary-key checklist', items: ['Unique: one key value identifies no more than one row.', 'Present: a primary-key value cannot be null.', 'Stable: the value should not need frequent changes.', 'Minimal: include only the column or columns needed to identify the record.'] },
      { type: 'callout', title: 'Unique is necessary, but meaning matters too', content: 'A useful key should stay stable for the life of the record. A changeable value such as a name or email address can create unnecessary work when other records refer to it.' },
      { type: 'text', content: 'Some tables use a generated identifier such as member_id. Other tables use a combination of columns when that combination naturally identifies one record. In both cases, the declared primary key enforces uniqueness and prevents null key values.' },
      { type: 'text', content: 'A table can have other unique fields as well. For example, a school might require every active email address to be unique. That does not make every unique field the primary key: the schema still chooses one primary key as the table’s main row identifier.' },
      { type: 'tip', title: 'A key should outlive ordinary changes', content: 'A member can change their name, email address, or year group while remaining the same member. A stable member_id lets those details change without breaking loans and other records that refer to that person.' },
    ],
    exercises: [
      {
        id: 'choose-primary-key', prompt: 'Which field is the best primary key for the members table?',
        options: [
          { id: 'member-id', label: 'member_id', feedback: 'Exactly. Each member_id is present and uniquely identifies one member record.' },
          { id: 'name', label: 'name', feedback: 'Names can repeat, as the two Ada Okafor records show, so name cannot reliably identify one row.' },
          { id: 'year-group', label: 'year_group', feedback: 'Many members can belong to the same year group, so this value is not unique.' },
        ],
        answer: 'member-id', explanation: 'A primary key must uniquely identify each row and cannot be null. member_id satisfies both requirements in this table.',
      },
      {
        id: 'primary-key-rules', prompt: 'Which pair of rules is enforced by a primary key?',
        options: [
          { id: 'unique-not-null', label: 'Every value is unique, and no key value is null', feedback: 'Exactly. Together, uniqueness and non-null values let the key identify every row.' },
          { id: 'sorted-numeric', label: 'Values are sorted and must be numbers', feedback: 'Primary keys do not control row order and do not have to be numeric.' },
          { id: 'readable-changeable', label: 'Values are easy to read and change often', feedback: 'Readability is optional, while frequent changes make a key less reliable for references.' },
        ],
        answer: 'unique-not-null', explanation: 'A declared primary key enforces unique, non-null key values. Its columns may use suitable non-numeric types as well.',
      },
      {
        id: 'why-not-name', prompt: 'Two members are both named Ada Okafor. What problem does this cause if name were the primary key?',
        options: [
          { id: 'duplicate-key', label: 'The key value would no longer identify one member uniquely', feedback: 'Exactly. A repeated value cannot serve as a reliable primary key.' },
          { id: 'wrong-type', label: 'Text values can’t be primary keys', feedback: 'Text can be a primary key; the problem here is the repeated value, not the type.' },
          { id: 'too-long', label: 'Names are too long to store', feedback: 'Length is not the issue; uniqueness is.' },
        ],
        answer: 'duplicate-key', explanation: 'A primary key must be unique. Because two members share the name Ada Okafor, name cannot reliably identify one row.',
      },
      {
        id: 'stability-matters', prompt: 'Why does the checklist prefer a primary key value that rarely changes?',
        options: [
          { id: 'avoid-update-work', label: 'Other records may refer to this key, so changing it would require updating every reference', feedback: 'Exactly. A stable key avoids cascading updates wherever it is referenced.' },
          { id: 'faster-storage', label: 'Stable values take up less storage space', feedback: 'Storage size is not the reason stability matters.' },
          { id: 'looks-neater', label: 'It only affects how neat the table looks', feedback: 'Stability affects every record that references this key, not just appearance.' },
        ],
        answer: 'avoid-update-work', explanation: 'A key that changes often creates extra work everywhere it is referenced, so a stable value is preferred.',
      },
      {
        id: 'other-unique-fields', prompt: 'A school requires every member’s email address to be unique. Does this make email the primary key?',
        options: [
          { id: 'not-automatically', label: 'Not automatically — a table can have other unique fields besides its one chosen primary key', feedback: 'Exactly. Uniqueness alone does not decide the primary key.' },
          { id: 'yes-any-unique', label: 'Yes — any unique field automatically becomes the primary key', feedback: 'Uniqueness alone does not make a field the primary key; the schema still designates one main identifier.' },
          { id: 'replaces-member-id', label: 'Yes — it should replace member_id', feedback: 'The lesson keeps member_id as the primary key; email is a separate unique field.' },
        ],
        answer: 'not-automatically', explanation: 'A table can have several unique fields. The schema still chooses one as its primary key, the main row identifier.',
      },
    ],
  },
  {
    id: 'foreign-keys', moduleId: 'keys', title: 'Connect related records',
    description: 'Use foreign keys to connect loans, books, and members.',
    objective: 'Recognize a foreign key and the record it references.',
    duration: '9 min', prerequisite: 'primary-keys', xp: 20,
    sections: [{ title: 'Connect records', start: 0 }, { title: 'Trace a connection', start: 3 }, { title: 'Enforce the relationship', start: 6 }],
    blocks: [
      { type: 'text', content: 'Libraries store books, members, and loans in separate tables. A loan still needs to say which member borrowed which book. Foreign keys create those connections.' },
      { type: 'table', caption: 'loans · Keys connect each loan to existing records', columns: ['loan_id', 'book_id', 'member_id', 'due_date'], rows: [['L501', '101', 'M102', '2026-09-18'], ['L502', '103', 'M101', '2026-09-20']] },
      { type: 'callout', title: 'A foreign key points to another record', content: 'A foreign key contains a value that must match a referenced key in another table. This rule preserves referential integrity: a loan cannot point to a member or book that does not exist.' },
      { type: 'text', content: 'In loans, member_id refers to members.member_id and book_id refers to books.book_id. The loan keeps its own primary key, loan_id, while using two foreign keys to connect related records.' },
      { type: 'table', caption: 'members · The referenced member records', columns: ['member_id', 'name'], rows: [['M101', 'Ada Okafor'], ['M102', 'Sam Chen']] },
      { type: 'list', title: 'Trace one connection', items: ['Start in the referencing table: loans.', 'Read the foreign-key value: member_id M102.', 'Find the matching key in the referenced table: members.member_id.', 'Use that member row to learn that Sam Chen borrowed the book.'] },
      { type: 'callout', title: 'The database checks the connection', content: 'If a loan contains member_id M999 but no member has that key, the foreign-key constraint rejects the change. This prevents an orphaned reference to a missing member.' },
      { type: 'text', content: 'A foreign-key column is not automatically unique. Sam Chen can borrow several books, so M102 may appear in several loan records. Each occurrence still points back to the same member row.' },
      { type: 'text', content: 'A foreign key may allow null unless the column also has a NOT NULL rule. When a non-null value is present, it must match a referenced key. Our completed loan records require both a member and a book, so the library would normally make those connections required.' },
      { type: 'callout', title: 'Primary and foreign keys do different jobs', content: 'loan_id identifies one loan. member_id and book_id connect that loan to records in other tables. A column can participate in different key roles depending on the table design.' },
      { type: 'list', title: 'When a referenced record changes', items: ['Changing a non-key detail, such as a member’s name, leaves the relationship intact.', 'Deleting a referenced member while loans still point to it should be rejected or handled by an explicit rule.', 'Automatic cascading can be useful, but it should be chosen deliberately because it changes related records too.'] },
    ],
    exercises: [
      {
        id: 'identify-foreign-key', prompt: 'Which field connects loan L501 to the member who borrowed the book?',
        options: [
          { id: 'loan-id', label: 'loan_id', feedback: 'loan_id identifies the loan record itself. It does not identify the member who borrowed the book.' },
          { id: 'member-id', label: 'member_id', feedback: 'Exactly. M102 refers to the matching member_id in the members table.' },
          { id: 'due-date', label: 'due_date', feedback: 'due_date describes when the book should return. It does not reference a member record.' },
        ],
        answer: 'member-id', explanation: 'The loans.member_id foreign key references members.member_id, connecting each loan to an existing member.',
      },
      {
        id: 'referential-integrity', prompt: 'No member has member_id M999. What should happen if a required loan tries to use M999?',
        options: [
          { id: 'reject', label: 'The database rejects the loan record', feedback: 'Exactly. The foreign-key constraint prevents a reference to a member that does not exist.' },
          { id: 'create-member', label: 'The database creates member M999 automatically', feedback: 'A foreign key checks the referenced data; it does not create a missing member record.' },
          { id: 'ignore', label: 'The database saves M999 without checking it', feedback: 'That would create an orphaned reference, which the foreign-key constraint is designed to prevent.' },
        ],
        answer: 'reject', explanation: 'Referential integrity requires a non-null foreign-key value to match a key in the referenced table.',
      },
      {
        id: 'two-foreign-keys', prompt: 'The loans table has both member_id and book_id as foreign keys. What does each one do?',
        options: [
          { id: 'two-references', label: 'Each one references a different table: member_id to members, book_id to books', feedback: 'Exactly. A table can hold more than one foreign key.' },
          { id: 'same-reference', label: 'Both reference the same table', feedback: 'They point to two different referenced tables, members and books.' },
          { id: 'primary-keys-too', label: 'Both are also the primary key of loans', feedback: 'loan_id is the primary key of loans; member_id and book_id are separate foreign keys.' },
        ],
        answer: 'two-references', explanation: 'A table can hold more than one foreign key, each connecting to a different referenced table.',
      },
      {
        id: 'repeating-foreign-key', prompt: 'Sam Chen (member_id M102) borrows three different books. What happens to member_id in the loans table?',
        options: [
          { id: 'repeats-ok', label: 'M102 appears in three loan rows, each pointing back to the same member', feedback: 'Exactly. A foreign-key value is not required to be unique.' },
          { id: 'must-be-unique', label: 'M102 can only appear once in the loans table', feedback: 'A foreign key column is not required to be unique; the same member can have several loans.' },
          { id: 'creates-new-member', label: 'A new member record is created for each loan', feedback: 'The same member record is reused; only the loan records are new.' },
        ],
        answer: 'repeats-ok', explanation: 'A foreign key value is not automatically unique. The same member_id can appear in several loans, each referencing the same member row.',
      },
      {
        id: 'loan-key-roles', prompt: 'In the loans table, what is loan_id’s role compared with member_id and book_id?',
        options: [
          { id: 'different-roles', label: 'loan_id is the primary key identifying the loan; member_id and book_id are foreign keys connecting it to other tables', feedback: 'Exactly. Primary and foreign keys do different jobs.' },
          { id: 'same-role', label: 'All three columns do the same job', feedback: 'loan_id identifies the row itself, while the other two connect it to related records.' },
          { id: 'foreign-only', label: 'loan_id is also a foreign key', feedback: 'loan_id is the loans table’s own primary key, not a reference to another table.' },
        ],
        answer: 'different-roles', explanation: 'Primary and foreign keys do different jobs: loan_id identifies the loan, while member_id and book_id connect it to related member and book records.',
      },
      {
        kind: 'matching', id: 'match-field-to-key-role', prompt: 'Match each field to its role in the loans table.',
        pairs: [
          { id: 'loan-id', left: 'loan_id', right: 'Primary key' },
          { id: 'member-id', left: 'member_id', right: 'Foreign key to members' },
          { id: 'book-id', left: 'book_id', right: 'Foreign key to books' },
          { id: 'due-date', left: 'due_date', right: 'Ordinary attribute' },
        ],
        explanation: 'loan_id identifies the loan itself. member_id and book_id are foreign keys connecting the loan to other tables. due_date is an ordinary attribute describing the loan, without identifying or referencing another table.',
      },
    ],
  },
  {
    id: 'composite-keys', moduleId: 'keys', title: 'One key, more than one column',
    description: 'See how a linking table can need two columns working together as its key.',
    objective: 'Recognize when a primary key must combine more than one column.',
    duration: '8 min', prerequisite: 'foreign-keys', xp: 20,
    sections: [{ title: 'Identify a pair', start: 0 }, { title: 'Test the combination', start: 3 }, { title: 'One key, several columns', start: 6 }],
    blocks: [
      { type: 'text', content: 'Some books have more than one author, and an author can write more than one book. A book_authors table can record each book–author pairing as its own row.' },
      { type: 'table', caption: 'book_authors · Each row pairs one book with one author', columns: ['book_id', 'author_id'], rows: [['101', 'A12'], ['101', 'A19'], ['102', 'A12']] },
      { type: 'callout', title: 'Neither column alone is unique', content: 'book_id 101 appears twice, once for each of its authors. author_id A12 also appears twice, once for each book they wrote. Neither column by itself can identify one row here.' },
      { type: 'text', content: 'The pair (book_id, author_id) does not repeat — each combination appears only once. The table can declare a primary key across both columns together, called a composite primary key.' },
      { type: 'list', title: 'Composite-key checklist', items: ['Combine only the columns needed to make each row unique.', 'Every column in the key must have a value; none can be null.', 'The same unique, present, and stable checklist from the previous lesson still applies to the whole combination.'] },
      { type: 'table', caption: 'Compare candidate keys', columns: ['Option', 'Unique alone?', 'Good primary key?'], rows: [['book_id', 'No', 'No'], ['author_id', 'No', 'No'], ['(book_id, author_id) together', 'Yes', 'Yes']] },
      { type: 'callout', title: 'A composite key is still one primary key', content: 'A table has exactly one primary key, whether it spans one column or several declared together. Here, that single key happens to be made of two columns.' },
      { type: 'text', content: 'book_id and author_id are still foreign keys as well, each pointing to its own referenced table. In book_authors, the two columns do two jobs at once: together they identify the row, and individually they connect it to a specific book and a specific author.' },
      { type: 'tip', title: 'Keep the combination minimal', content: 'If (book_id, author_id) already identifies a pairing, adding another column to the primary key would not make it more correct. A composite key should contain every column needed for uniqueness and no unrelated extras.' },
    ],
    exercises: [
      {
        id: 'why-not-single-column', prompt: 'In book_authors, why can’t book_id alone be the primary key?',
        options: [
          { id: 'repeats', label: 'book_id repeats whenever a book has more than one author', feedback: 'Exactly. A repeating value cannot uniquely identify a row.' },
          { id: 'wrong-type', label: 'book_id has the wrong data type', feedback: 'Type is not the issue; repetition is.' },
          { id: 'too-short', label: 'book_id is too short a value', feedback: 'Length does not determine uniqueness.' },
        ],
        answer: 'repeats', explanation: 'book_id repeats across rows whenever one book has multiple authors, so it cannot uniquely identify a row alone.',
      },
      {
        id: 'identify-composite-key', prompt: 'Which combination uniquely identifies each row in book_authors?',
        options: [
          { id: 'pair', label: '(book_id, author_id) together', feedback: 'Exactly. Together, the two columns form a composite primary key.' },
          { id: 'book-only', label: 'book_id alone', feedback: 'This repeats when a book has multiple authors.' },
          { id: 'author-only', label: 'author_id alone', feedback: 'This repeats when an author has written multiple books.' },
        ],
        answer: 'pair', explanation: 'Together, book_id and author_id form a composite primary key: each pairing appears only once.',
      },
      {
        id: 'composite-key-rules', prompt: 'Which rule still applies to a composite primary key?',
        options: [
          { id: 'still-not-null', label: 'Every column in the key must have a value; none can be null', feedback: 'Exactly. All columns in the combination are required.' },
          { id: 'one-column-enough', label: 'Only one of the columns needs a value', feedback: 'Both columns in the combination need a value, since the whole combination is the identifier.' },
          { id: 'can-repeat-pair', label: 'The same pairing of values can repeat in different rows', feedback: 'A primary key, composite or not, cannot repeat its value across rows.' },
        ],
        answer: 'still-not-null', explanation: 'A composite primary key still must be fully present and unique — every column in the combination is required, and the combination cannot repeat.',
      },
      {
        id: 'foreign-and-composite', prompt: 'In book_authors, what role does book_id play, beyond being part of the primary key?',
        options: [
          { id: 'foreign-key-role', label: 'It is a foreign key referencing books.book_id', feedback: 'Exactly. book_id does two jobs at once.' },
          { id: 'unrelated', label: 'It has no connection to the books table', feedback: 'book_id links this row back to a specific book record.' },
          { id: 'replaces-title', label: 'It stores the book’s title directly', feedback: 'book_id stores an identifying value, not the title itself.' },
        ],
        answer: 'foreign-key-role', explanation: 'book_id does two jobs at once: it helps form the composite primary key, and it is a foreign key pointing to books.book_id.',
      },
      {
        id: 'how-many-primary-keys', prompt: 'How many primary keys does the book_authors table have?',
        options: [
          { id: 'one', label: 'One — it is just made of two columns together', feedback: 'Exactly. A table always has exactly one primary key.' },
          { id: 'two', label: 'Two — one for each column', feedback: 'A table has exactly one primary key, even when it spans multiple columns.' },
          { id: 'none', label: 'None — composite tables don’t need one', feedback: 'A linking table still needs an identifier, formed here by both columns together.' },
        ],
        answer: 'one', explanation: 'A table always has exactly one primary key. Here, that single key is composed of two columns declared together.',
      },
    ],
  },
  {
    id: 'one-to-many', moduleId: 'relationships', title: 'When one connects to many',
    description: 'See how one member can have many loans.',
    objective: 'Identify a one-to-many relationship and know which table holds the foreign key.',
    duration: '8 min', prerequisite: 'composite-keys', xp: 20,
    sections: [{ title: 'Members and loans', start: 0 }, { title: 'Read both directions', start: 3 }, { title: 'Test the relationship', start: 6 }],
    blocks: [
      { type: 'text', content: 'Tables rarely stand alone. loans already hinted at this: one member can have several loans, but each loan belongs to exactly one member. This pattern is called a one-to-many relationship.' },
      { type: 'table', caption: 'members · One member can have several loans', columns: ['member_id', 'name'], rows: [['M101', 'Ada Okafor'], ['M102', 'Sam Chen']] },
      { type: 'table', caption: 'loans · Each loan names exactly one member', columns: ['loan_id', 'book_id', 'member_id'], rows: [['L501', '101', 'M102'], ['L502', '103', 'M101'], ['L503', '102', 'M101']] },
      { type: 'callout', title: 'Read the relationship in both directions', content: '“One member can have many loans” describes the one side. “Each loan belongs to one member” describes the many side, looking back.' },
      { type: 'text', content: 'The foreign key always lives on the many side. loans.member_id references members.member_id because many loans can point to the same member; there is no need to store a list of loan_ids inside one member row.' },
      { type: 'list', title: 'Spot a one-to-many relationship', items: ['Look for a foreign key column referencing another table’s primary key.', 'The table holding the foreign key is the “many” side.', 'The referenced table is the “one” side.', 'The same referenced key value can appear in more than one row of the “many” table.'] },
      { type: 'callout', title: 'Why not store it the other way around', content: 'A members row cannot hold a growing list of loan_ids in a single field without breaking the one-value-per-field rule from earlier. Keeping loans as its own table with a foreign key handles any number of loans cleanly.' },
      { type: 'text', content: 'Books and loans share this pattern too: one book can appear in many loans over time as it is borrowed, returned, and borrowed again, while each loan still names exactly one book.' },
      { type: 'list', title: 'Test the relationship with two questions', items: ['For one member, how many loan records may exist? Potentially many.', 'For one loan, how many members may it belong to? Exactly one.', 'If the answers are “many” and “one,” place the foreign key on the record-by-record many side.'] },
    ],
    exercises: [
      {
        id: 'find-the-many-side', prompt: 'In the members–loans relationship, which table is the “many” side?',
        options: [
          { id: 'loans-table', label: 'loans — it holds the foreign key member_id', feedback: 'Exactly. The table holding the foreign key is the many side.' },
          { id: 'members-table', label: 'members', feedback: 'members is the “one” side; it does not repeat member_id within itself.' },
          { id: 'both-equal', label: 'Both tables equally', feedback: 'One-to-many is not symmetrical: one side holds the foreign key.' },
        ],
        answer: 'loans-table', explanation: 'The table holding the foreign key is the many side. loans.member_id can repeat the same member across several loans.',
      },
      {
        id: 'why-foreign-key-placement', prompt: 'Why does member_id live in loans rather than a list of loan_ids living in members?',
        options: [
          { id: 'one-value-per-field', label: 'A field should hold one value; a member can have several loans, so those loans belong in their own table', feedback: 'Exactly. This follows the one-value-per-field rule.' },
          { id: 'members-smaller', label: 'The members table is smaller', feedback: 'Table size is not the reason; the placement follows from which side can repeat.' },
          { id: 'random-choice', label: 'Either placement works equally well', feedback: 'The placement follows directly from which side can repeat, not from preference.' },
        ],
        answer: 'one-value-per-field', explanation: 'Storing a growing list of loan_ids inside one members row would break the rule that a field holds one value. Placing member_id on the loans side handles any number of loans cleanly.',
      },
      {
        id: 'repeat-detection', prompt: 'member_id M101 appears in two different loans rows. What does this tell you?',
        options: [
          { id: 'confirms-one-to-many', label: 'It confirms loans is the many side of a one-to-many relationship with members', feedback: 'Exactly. A repeating foreign key value is expected on the many side.' },
          { id: 'means-duplicate-error', label: 'It means the data has a duplicate error', feedback: 'A repeating foreign key value is expected and correct in a one-to-many relationship.' },
          { id: 'means-composite-key', label: 'It means loan_id and member_id form a composite key', feedback: 'loan_id alone is the loans primary key; member_id repeating does not create a composite key here.' },
        ],
        answer: 'confirms-one-to-many', explanation: 'A foreign key value repeating across rows is exactly what identifies the many side of a one-to-many relationship.',
      },
      {
        id: 'one-book-many-loans', prompt: 'A book can be borrowed, returned, and borrowed again over time. What kind of relationship does this describe between books and loans?',
        options: [
          { id: 'one-to-many-books', label: 'One-to-many — one book can appear in many loan records over time', feedback: 'Exactly. Each loan still names exactly one book.' },
          { id: 'one-to-one-books', label: 'One-to-one — a book can only ever be loaned once', feedback: 'A book can appear across many loan records over its lifetime, not just once.' },
          { id: 'many-to-many-books', label: 'Many-to-many — many books connect to many loans directly', feedback: 'Each loan still names exactly one book; the many side belongs only to loans.' },
        ],
        answer: 'one-to-many-books', explanation: 'Each loan names exactly one book, while one book can appear across many loan records over time — the same one-to-many pattern as members and loans.',
      },
      {
        id: 'cardinality-language', prompt: 'Which sentence correctly states the relationship between members and loans?',
        options: [
          { id: 'correct-sentence', label: 'One member can have many loans; each loan belongs to exactly one member', feedback: 'Exactly. This names both directions correctly.' },
          { id: 'reversed-sentence', label: 'One loan can have many members; each member belongs to exactly one loan', feedback: 'This reverses which side is “one” and which is “many.”' },
          { id: 'equal-sentence', label: 'Members and loans always match one-to-one', feedback: 'A member can have zero, one, or many loans, not exactly one.' },
        ],
        answer: 'correct-sentence', explanation: 'Naming the relationship in both directions — one member, many loans; each loan, one member — is how a one-to-many relationship is described.',
      },
    ],
  },
  {
    id: 'one-to-one', moduleId: 'relationships', title: 'When one connects to exactly one',
    description: 'See when a table is split into two, matched one-to-one.',
    objective: 'Recognize a one-to-one relationship and why a table might be split this way.',
    duration: '7 min', prerequisite: 'one-to-many', xp: 20,
    sections: [{ title: 'Members and cards', start: 0 }, { title: 'Enforce uniqueness', start: 3 }, { title: 'Compare relationships', start: 6 }],
    blocks: [
      { type: 'text', content: 'Some relationships are narrower than one-to-many: exactly one record on each side. The library issues each member exactly one active membership card, and each card belongs to exactly one member. This shape lets the database enforce a true pair rather than a growing collection.' },
      { type: 'table', caption: 'members · Core member details', columns: ['member_id', 'name'], rows: [['M101', 'Ada Okafor'], ['M102', 'Sam Chen']] },
      { type: 'table', caption: 'membership_cards · One card per member', columns: ['card_id', 'member_id', 'issued_on'], rows: [['C1', 'M101', '2025-01-10'], ['C2', 'M102', '2025-03-02']] },
      { type: 'callout', title: 'member_id is unique here too', content: 'Unlike loans.member_id, membership_cards.member_id does not repeat: each member_id value appears in at most one card row, because a member holds exactly one active card.' },
      { type: 'text', content: 'This is what makes the relationship one-to-one rather than one-to-many: the foreign key column itself is also constrained to be unique, so it cannot point back to the same member more than once.' },
      { type: 'list', title: 'Why split the data into two tables', items: ['Keep optional or occasional information out of the main table.', 'Group rarely-used fields together without adding empty columns to every member row.', 'Apply different rules or permissions to the separate table if needed.'] },
      { type: 'table', caption: 'Compare the two relationship shapes', columns: ['Relationship', 'Foreign key column', 'Can the FK value repeat?'], rows: [['One-to-many (loans → members)', 'member_id', 'Yes'], ['One-to-one (membership_cards → members)', 'member_id', 'No']] },
      { type: 'tip', title: 'One-to-one has two decisions', content: 'One-to-one is used deliberately, often to separate optional or sensitive information. A unique foreign key limits each member to at most one matching card; NOT NULL or another business rule decides whether every member must have one. Cardinality and optional participation are related, but not identical.' },
    ],
    exercises: [
      {
        id: 'why-one-to-one', prompt: 'What makes membership_cards a one-to-one relationship with members, not one-to-many?',
        options: [
          { id: 'unique-fk', label: 'member_id in membership_cards is unique — it never repeats across rows', feedback: 'Exactly. A unique foreign key is what makes this one-to-one.' },
          { id: 'small-table', label: 'The membership_cards table has few rows', feedback: 'Table size does not decide the relationship shape; the uniqueness of the foreign key does.' },
          { id: 'card-id-primary', label: 'card_id is the primary key', feedback: 'That is true, but it does not by itself make the relationship one-to-one; the foreign key’s uniqueness does.' },
        ],
        answer: 'unique-fk', explanation: 'A one-to-one relationship requires the foreign key column itself to be unique, so it can reference each row on the other side no more than once.',
      },
      {
        id: 'compare-fk-uniqueness', prompt: 'In loans, member_id can repeat. In membership_cards, member_id cannot repeat. What does this difference show?',
        options: [
          { id: 'shows-relationship-shape', label: 'It shows loans is one-to-many with members, while membership_cards is one-to-one', feedback: 'Exactly. Whether a foreign key can repeat is exactly what distinguishes these relationship shapes.' },
          { id: 'shows-error', label: 'It shows one of the two tables has an error', feedback: 'Both patterns are valid; they simply describe different relationship shapes.' },
          { id: 'shows-primary-key-change', label: 'It shows member_id changed which table’s primary key it belongs to', feedback: 'member_id is a foreign key in both tables; its uniqueness rule is what differs.' },
        ],
        answer: 'shows-relationship-shape', explanation: 'Whether a foreign key column is allowed to repeat is exactly what distinguishes one-to-many from one-to-one.',
      },
      {
        id: 'when-to-split', prompt: 'Why might a library split membership_cards into its own table instead of adding issued_on directly to members?',
        options: [
          { id: 'optional-data', label: 'To keep occasional or optional information separate from the core member record', feedback: 'Exactly. One-to-one splits are typically a deliberate design choice for this reason.' },
          { id: 'must-split', label: 'Every table must be split into two eventually', feedback: 'Splitting is a deliberate design choice, not a required step for every table.' },
          { id: 'faster-queries-always', label: 'It always makes every query faster', feedback: 'Splitting does not guarantee faster queries; the reason here is organizing optional data.' },
        ],
        answer: 'optional-data', explanation: 'One-to-one splits are typically a deliberate choice to separate optional, sensitive, or occasional data from the main table.',
      },
      {
        id: 'reading-one-to-one', prompt: 'Which statement correctly describes the members–membership_cards relationship?',
        options: [
          { id: 'exactly-one-sentence', label: 'Each member has at most one card, and each card belongs to exactly one member', feedback: 'Exactly. A one-to-one relationship pairs at most one record on each side.' },
          { id: 'many-cards-sentence', label: 'Each member can hold many cards at once', feedback: 'The lesson describes exactly one active card per member.' },
          { id: 'no-connection-sentence', label: 'Cards and members are unrelated tables', feedback: 'membership_cards.member_id directly references members.member_id.' },
        ],
        answer: 'exactly-one-sentence', explanation: 'A one-to-one relationship pairs at most one record on each side; here, one member matches one card.',
      },
      {
        id: 'identify-relationship-type', prompt: 'A school assigns each student exactly one locker, and each locker is assigned to at most one student. What relationship type is this?',
        options: [
          { id: 'one-to-one-locker', label: 'One-to-one', feedback: 'Exactly. One match on each side is the definition of one-to-one.' },
          { id: 'one-to-many-locker', label: 'One-to-many', feedback: 'One-to-many would allow one student to hold several lockers, or vice versa.' },
          { id: 'many-to-many-locker', label: 'Many-to-many', feedback: 'Many-to-many would allow many students to share many lockers at once.' },
        ],
        answer: 'one-to-one-locker', explanation: 'Exactly one match on each side — one student, one locker — is the definition of a one-to-one relationship.',
      },
    ],
  },
  {
    id: 'many-to-many', moduleId: 'relationships', title: 'When many connect to many',
    description: 'Revisit book_authors to see a full many-to-many relationship.',
    objective: 'Explain why a many-to-many relationship needs its own linking table.',
    duration: '9 min', prerequisite: 'one-to-one', xp: 20,
    sections: [{ title: 'Books and authors', start: 0 }, { title: 'Link the records', start: 3 }, { title: 'Compare and apply', start: 7 }],
    blocks: [
      { type: 'text', content: 'The Keys module introduced book_authors to explain composite keys. Now we can name what it represents: a many-to-many relationship between books and authors.' },
      { type: 'table', caption: 'books · Some books have more than one author', columns: ['book_id', 'title'], rows: [['101', 'The River Journey'], ['102', 'A Map of Stars']] },
      { type: 'table', caption: 'authors · Some authors write more than one book', columns: ['author_id', 'name'], rows: [['A12', 'Noor Aziz'], ['A19', 'Femi Bello']] },
      { type: 'table', caption: 'book_authors · Linking table pairs one book with one author', columns: ['book_id', 'author_id'], rows: [['101', 'A12'], ['101', 'A19'], ['102', 'A12']] },
      { type: 'callout', title: 'Neither side alone can hold the connection', content: 'A books row cannot list several author_ids in one field, and an authors row cannot list several book_ids in one field, without breaking the one-value-per-field rule. A separate linking table records each pairing as its own row.' },
      { type: 'text', content: 'This is different from one-to-many. In loans, only one side — loans — held the foreign key and could repeat. Here, both books and authors can appear multiple times, once in the linking table for each connection.' },
      { type: 'list', title: 'Recognize a many-to-many relationship', items: ['One book can relate to many authors, and one author can relate to many books.', 'Neither original table can hold the connection with a single foreign key column.', 'A linking table sits between them, with a foreign key to each side.', 'The linking table’s primary key is usually the composite of both foreign keys.'] },
      { type: 'table', caption: 'Compare all three relationship shapes', columns: ['Relationship', 'Example', 'How it’s stored'], rows: [['One-to-one', 'members ↔ membership_cards', 'A unique foreign key on one side'], ['One-to-many', 'members ↔ loans', 'An ordinary foreign key on the many side'], ['Many-to-many', 'books ↔ authors', 'A linking table with a foreign key to each side']] },
      { type: 'callout', title: 'The linking table is a real table', content: 'book_authors is not a special kind of object; it is an ordinary table whose only job is to record which books connect to which authors.' },
      { type: 'tip', title: 'A relationship can have its own details', content: 'A linking table can store facts about the connection itself. book_authors might add contribution_role to record whether an author wrote, edited, or illustrated that particular book. That fact belongs to the pairing, not to either record alone.' },
    ],
    exercises: [
      {
        id: 'why-linking-table', prompt: 'Why can’t authors be connected to books using an ordinary foreign key on either table?',
        options: [
          { id: 'both-sides-repeat', label: 'Both sides need to reference more than one row on the other side, and a plain foreign key column can only point to one row', feedback: 'Exactly. That is why a many-to-many relationship needs a linking table.' },
          { id: 'too-many-books', label: 'There are too many books to store', feedback: 'Table size is not the limitation; the shape of the relationship is.' },
          { id: 'authors-have-no-id', label: 'Authors don’t have a primary key', feedback: 'authors has author_id as its primary key; that is not the issue here.' },
        ],
        answer: 'both-sides-repeat', explanation: 'A many-to-many relationship needs a separate linking table because a single foreign key column can only reference one row, and here both sides need multiple connections.',
      },
      {
        id: 'linking-table-key', prompt: 'What is the primary key of book_authors?',
        options: [
          { id: 'composite-pair', label: 'The combination of book_id and author_id', feedback: 'Exactly, as covered when book_authors was introduced.' },
          { id: 'book-id-only', label: 'book_id alone', feedback: 'book_id repeats whenever a book has multiple authors, so it can’t be the primary key alone.' },
          { id: 'new-id-column', label: 'A new id column must always be added', feedback: 'A linking table’s composite key is often enough; it doesn’t require a separate id column.' },
        ],
        answer: 'composite-pair', explanation: 'As covered when book_authors was introduced, the pairing of book_id and author_id together forms the composite primary key.',
      },
      {
        id: 'many-to-many-vs-one-to-many', prompt: 'How does the books–authors relationship differ from the members–loans relationship?',
        options: [
          { id: 'both-sides-repeat-diff', label: 'In books–authors, both sides can repeat through the linking table; in members–loans, only loans repeats', feedback: 'Exactly. That difference is what makes one many-to-many and the other one-to-many.' },
          { id: 'no-difference', label: 'They work exactly the same way', feedback: 'members–loans uses a single ordinary foreign key; books–authors needs a linking table because both sides repeat.' },
          { id: 'loans-is-many-to-many', label: 'members–loans is also many-to-many', feedback: 'Each loan still names exactly one member, so that relationship stays one-to-many.' },
        ],
        answer: 'both-sides-repeat-diff', explanation: 'One-to-many needs only one foreign key column, on the many side. Many-to-many needs a linking table because both original tables can connect to several rows on the other side.',
      },
      {
        id: 'trace-many-to-many', prompt: 'Using book_authors, which authors wrote book 101?',
        options: [
          { id: 'a12-and-a19', label: 'A12 and A19', feedback: 'Exactly. Book 101 pairs with both authors in book_authors.' },
          { id: 'a12-only', label: 'A12 only', feedback: 'book_authors also pairs book 101 with author A19.' },
          { id: 'a19-only', label: 'A19 only', feedback: 'book_authors also pairs book 101 with author A12.' },
        ],
        answer: 'a12-and-a19', explanation: 'Reading book_authors for book_id 101 shows two rows, pairing it with both A12 and A19.',
      },
      {
        id: 'identify-many-to-many-scenario', prompt: 'A school lets each student join several clubs, and each club has several students. What kind of relationship is this, and how would it typically be stored?',
        options: [
          { id: 'many-to-many-clubs', label: 'Many-to-many — a linking table would pair each student with each club they join', feedback: 'Exactly. Both sides connecting to several rows on the other side means many-to-many.' },
          { id: 'one-to-many-clubs', label: 'One-to-many — clubs would hold a students foreign key', feedback: 'A single foreign key column can’t represent one student belonging to several clubs and one club having several students.' },
          { id: 'one-to-one-clubs', label: 'One-to-one — each student joins exactly one club', feedback: 'The scenario describes each student joining several clubs, not exactly one.' },
        ],
        answer: 'many-to-many-clubs', explanation: 'Whenever both sides can connect to several rows on the other side, the relationship is many-to-many and needs a linking table, just like book_authors.',
      },
      {
        kind: 'matching', id: 'match-scenario-to-relationship', prompt: 'Match each scenario to its relationship type.',
        pairs: [
          { id: 'members-loans', left: 'One member can have many loans; each loan belongs to one member', right: 'One-to-many' },
          { id: 'members-cards', left: 'One member holds exactly one membership card; each card belongs to one member', right: 'One-to-one' },
          { id: 'books-authors', left: 'One book can have many authors; one author can write many books', right: 'Many-to-many' },
        ],
        explanation: 'The relationship type follows from how many rows can match on each side: exactly one on both sides is one-to-one, one side repeating is one-to-many, and both sides repeating needs a linking table for many-to-many.',
      },
    ],
  },
  {
    id: 'why-normalise', moduleId: 'normalisation', title: 'The trouble with duplicate data',
    description: 'See what goes wrong when one table tries to hold everything.',
    objective: 'Identify problems caused by repeating the same data across rows.',
    duration: '8 min', prerequisite: 'many-to-many', xp: 20,
    sections: [{ title: 'Repeated facts', start: 0 }, { title: 'Understand the problems', start: 3 }, { title: 'Split the facts', start: 6 }],
    blocks: [
      { type: 'text', content: 'Splitting data into books, members, and loans might look like extra effort compared with one big table. This lesson shows why that extra structure prevents real problems.' },
      { type: 'table', caption: 'loan_records · One flattened table repeats member and book details', columns: ['loan_id', 'member_name', 'book_title', 'due_date'], rows: [['L501', 'Sam Chen', 'The River Journey', '2026-09-18'], ['L502', 'Ada Okafor', 'The Hidden Garden', '2026-09-20'], ['L503', 'Ada Okafor', 'A Map of Stars', '2026-09-22']] },
      { type: 'callout', title: 'The same fact is stored more than once', content: 'Ada Okafor’s name is stored in two separate rows. If she changes her name, both rows must be updated, or the records will disagree about who she is.' },
      { type: 'list', title: 'Problems this duplication causes', items: ['Update anomaly: changing a repeated fact means finding and editing every row that repeats it.', 'Insertion anomaly: a new member with no loans yet has nowhere to be recorded, since member details only exist inside loan rows.', 'Deletion anomaly: deleting Ada Okafor’s only remaining loan would delete her member details entirely.'] },
      { type: 'text', content: 'These problems come from mixing two different kinds of facts — who the member is, and what was borrowed — inside a single row that repeats one of them.' },
      { type: 'table', caption: 'Split the same information across tables', columns: ['Table', 'What it stores'], rows: [['members', 'Each member’s details, stored once'], ['books', 'Each book’s details, stored once'], ['loans', 'Which member borrowed which book, referencing both by key']] },
      { type: 'callout', title: 'Normalisation is a set of rules for this splitting', content: 'Normal forms give a precise way to decide how far to split a table so that each fact is stored in exactly one place. The next lessons introduce the first three of these rules.' },
      { type: 'text', content: 'The books, members, and loans tables used throughout this course already follow these rules, which is part of why they avoid the problems shown above.' },
      { type: 'list', title: 'Group facts by what they describe', items: ['Member facts, such as name and year group, belong in members.', 'Book facts, such as title and publication year, belong in books.', 'Borrowing facts, such as member, book, and due date, belong in loans.', 'Connect these subjects with keys instead of repeating their descriptive details.'] },
    ],
    exercises: [
      {
        id: 'spot-duplication', prompt: 'In loan_records, what does storing “Ada Okafor” twice risk?',
        options: [
          { id: 'update-anomaly', label: 'An update anomaly — both rows must change if her name changes, or the records will disagree', feedback: 'Exactly. Repeating a fact risks disagreement between copies.' },
          { id: 'faster-search', label: 'It makes her loans faster to search', feedback: 'Duplication doesn’t help search speed; it creates a risk of disagreement between rows.' },
          { id: 'required-by-sql', label: 'SQL requires repeating names this way', feedback: 'SQL does not require this; separating members into their own table avoids the repetition.' },
        ],
        answer: 'update-anomaly', explanation: 'Repeating the same fact in multiple rows creates an update anomaly: every copy must be changed together, or the data becomes inconsistent.',
      },
      {
        id: 'insertion-anomaly', prompt: 'A new member joins the library but hasn’t borrowed anything yet. What problem does loan_records have here?',
        options: [
          { id: 'insertion-anomaly-answer', label: 'There is nowhere to record the new member, since member details only appear inside loan rows', feedback: 'Exactly. This is an insertion anomaly.' },
          { id: 'too-many-columns', label: 'The table would need too many columns', feedback: 'The issue isn’t column count; it’s that member details are only ever attached to a loan row.' },
          { id: 'no-problem', label: 'There is no problem', feedback: 'Without a loan, the new member has no row at all in this flattened design.' },
        ],
        answer: 'insertion-anomaly-answer', explanation: 'Because member details live only inside loan rows, a member without a loan cannot be recorded — this is an insertion anomaly.',
      },
      {
        id: 'deletion-anomaly', prompt: 'Ada Okafor’s loans are both returned and deleted from loan_records. What is lost?',
        options: [
          { id: 'member-details-lost', label: 'Her member details, since they only existed inside those loan rows', feedback: 'Exactly. This is a deletion anomaly.' },
          { id: 'nothing-lost', label: 'Nothing — her details are stored safely elsewhere', feedback: 'In this flattened table, her details exist only inside the loan rows being deleted.' },
          { id: 'book-details-lost', label: 'Only the book details are lost', feedback: 'Both her member details and the loaned books’ titles disappear from this flattened row.' },
        ],
        answer: 'member-details-lost', explanation: 'When member facts are only ever stored alongside a loan, deleting the last loan deletes the member’s details too — a deletion anomaly.',
      },
      {
        id: 'why-split-tables', prompt: 'What is the underlying cause of all three anomalies in loan_records?',
        options: [
          { id: 'mixed-facts', label: 'Two different kinds of facts — member details and loan details — are mixed into rows that repeat one of them', feedback: 'Exactly. Mixing different kinds of facts causes all three anomalies.' },
          { id: 'too-many-rows', label: 'The table simply has too many rows', feedback: 'Row count isn’t the cause; mixing different kinds of facts together is.' },
          { id: 'wrong-data-types', label: 'The columns use the wrong data types', feedback: 'Data types aren’t the issue here; the table’s structure is.' },
        ],
        answer: 'mixed-facts', explanation: 'Anomalies come from combining facts about different things in one repeating row. Splitting them into members, books, and loans keeps each fact in one place.',
      },
      {
        id: 'library-schema-benefit', prompt: 'Why do the separate books, members, and loans tables avoid the problems seen in loan_records?',
        options: [
          { id: 'each-fact-once', label: 'Each member’s or book’s details are stored exactly once, in their own table', feedback: 'Exactly. Storing each fact once, connected by foreign keys, prevents these anomalies.' },
          { id: 'fewer-rows-total', label: 'They simply contain fewer rows overall', feedback: 'Total row count isn’t why the anomalies are avoided; storing each fact once is.' },
          { id: 'no-foreign-keys-needed', label: 'They avoid needing any foreign keys', feedback: 'The opposite is true — foreign keys are exactly how loans references members and books without repeating their details.' },
        ],
        answer: 'each-fact-once', explanation: 'Splitting the data so each fact — a member’s name, a book’s title — is stored exactly once, and connecting the tables with foreign keys, is what prevents update, insertion, and deletion anomalies.',
      },
    ],
  },
  {
    id: 'first-normal-form', moduleId: 'normalisation', title: 'First normal form: one value per cell',
    description: 'Fix a books table that crams several authors into one field.',
    objective: 'Recognize a first normal form violation and how to correct it.',
    duration: '7 min', prerequisite: 'why-normalise', xp: 20,
    sections: [{ title: 'One value per field', start: 0 }, { title: 'Fix the structure', start: 3 }, { title: 'Check the rule', start: 6 }],
    blocks: [
      { type: 'text', content: 'First normal form, or 1NF, is the most basic rule: every field should hold a single, atomic value, not a list of values or a repeating group.' },
      { type: 'table', caption: 'books · A 1NF violation', columns: ['book_id', 'title', 'authors'], rows: [['101', 'The River Journey', 'Noor Aziz, Femi Bello'], ['102', 'A Map of Stars', 'Noor Aziz']] },
      { type: 'callout', title: 'authors packs more than one value into one field', content: 'Storing “Noor Aziz, Femi Bello” as text in a single field mixes two authors together. The database can’t easily search for one author, count them, or connect either one to their own record.' },
      { type: 'text', content: 'This is exactly the many-to-many situation from the previous module. Two authors write book 101, and the field tries to represent that inside a single cell instead of using separate rows.' },
      { type: 'table', caption: 'A 1NF-compliant fix using a linking table', columns: ['book_id', 'author_id'], rows: [['101', 'A12'], ['101', 'A19'], ['102', 'A12']] },
      { type: 'list', title: 'Signs a table might violate 1NF', items: ['A field contains a comma-separated or delimited list of values.', 'A field’s meaning changes depending on how many items it holds.', 'Answering “how many X does this row have” requires parsing text instead of counting rows.'] },
      { type: 'callout', title: '1NF is about shape, not meaning', content: '1NF does not ask whether the data is organized well overall; it only asks whether each field holds one atomic value. The next lesson looks at deeper duplication problems that 1NF alone does not catch.' },
      { type: 'text', content: 'Every table used so far in this course — books, members, loans, and book_authors — already satisfies 1NF: each field holds exactly one value.' },
      { type: 'tip', title: 'Atomic depends on the job', content: 'A full name can be one value when the system only displays it. If the system must sort by family name or address people by given name, separate fields may be more useful. “One value” should match how the data needs to be used.' },
    ],
    exercises: [
      {
        id: 'identify-1nf-violation', prompt: 'What makes the original books.authors field a 1NF violation?',
        options: [
          { id: 'multiple-values-one-cell', label: 'It stores more than one author’s name inside a single cell', feedback: 'Exactly. 1NF requires a single atomic value per field.' },
          { id: 'wrong-data-type', label: 'It uses the wrong data type', feedback: 'The field’s type isn’t the issue; the number of values packed into one cell is.' },
          { id: 'too-many-rows', label: 'The books table has too many rows', feedback: 'Row count doesn’t relate to 1NF; the contents of a single field do.' },
        ],
        answer: 'multiple-values-one-cell', explanation: '1NF requires each field to hold a single atomic value. Packing several author names into one field breaks that rule.',
      },
      {
        id: 'fix-1nf', prompt: 'How does the book_authors linking table fix the 1NF violation?',
        options: [
          { id: 'one-author-per-row', label: 'Each row pairs the book with exactly one author, so no field holds more than one value', feedback: 'Exactly. Every field now holds a single atomic value.' },
          { id: 'removes-authors', label: 'It removes authors from the database entirely', feedback: 'Authors are still fully recorded, just one per row instead of packed into a single field.' },
          { id: 'renames-column', label: 'It just renames the authors column', feedback: 'The fix restructures the data into separate rows, not just a renamed column.' },
        ],
        answer: 'one-author-per-row', explanation: 'Splitting the comma-separated field into one row per book–author pairing means every field holds exactly one value, satisfying 1NF.',
      },
      {
        id: 'spot-repeating-group', prompt: 'A students table has a field called clubs containing “Chess, Art, Drama” for one student. What 1NF problem does this show?',
        options: [
          { id: 'repeating-group', label: 'A repeating group — several club memberships packed into a single field', feedback: 'Exactly. This is a classic 1NF violation.' },
          { id: 'missing-primary-key', label: 'A missing primary key', feedback: 'The students table can still have a perfectly good primary key; the problem is specific to the clubs field.' },
          { id: 'wrong-table-name', label: 'An incorrectly named table', feedback: 'The table’s name isn’t relevant to 1NF; the shape of the clubs field is.' },
        ],
        answer: 'repeating-group', explanation: 'A field holding several delimited values, like a list of club names, is a repeating group and violates 1NF.',
      },
      {
        id: 'counting-problem', prompt: 'Why is it hard to count how many authors book 101 has while authors is still one combined text field?',
        options: [
          { id: 'requires-parsing', label: 'The database would have to parse the text and split it apart before counting', feedback: 'Exactly. Non-atomic fields resist direct counting or querying.' },
          { id: 'not-possible-at-all', label: 'It is completely impossible to know', feedback: 'The count could still be read by a person; the database just can’t treat it as separate values without extra parsing.' },
          { id: 'always-exactly-one', label: 'Every book always has exactly one author', feedback: 'The example itself shows book 101 has two authors packed into one field.' },
        ],
        answer: 'requires-parsing', explanation: 'Because the field is not atomic, the database cannot directly count or query the individual values without first parsing the text — exactly what 1NF is designed to avoid.',
      },
      {
        id: 'still-1nf-compliant', prompt: 'book_authors has two columns, book_id and author_id, each holding a single value per row. Does this table satisfy 1NF?',
        options: [
          { id: 'yes-satisfies', label: 'Yes — every field in every row holds exactly one atomic value', feedback: 'Exactly. 1NF is satisfied regardless of the primary key’s shape.' },
          { id: 'no-composite-key', label: 'No — a composite primary key breaks 1NF', feedback: 'A composite primary key is unrelated to 1NF; 1NF is only about atomic field values.' },
          { id: 'no-too-few-columns', label: 'No — the table needs more columns to satisfy 1NF', feedback: '1NF doesn’t set a minimum number of columns; it only requires atomic values in the columns present.' },
        ],
        answer: 'yes-satisfies', explanation: '1NF only requires every field to hold a single atomic value. book_authors meets this even though its primary key spans two columns.',
      },
    ],
  },
  {
    id: 'second-third-normal-form', moduleId: 'normalisation', title: 'Removing partial and indirect dependencies',
    description: 'Take normalisation further with 2NF and 3NF, at an introductory level.',
    objective: 'Recognize a partial dependency and a transitive dependency in a table.',
    duration: '9 min', prerequisite: 'first-normal-form', xp: 20,
    sections: [{ title: 'Second normal form', start: 0 }, { title: 'Third normal form', start: 4 }, { title: 'Split safely', start: 7 }],
    blocks: [
      { type: 'text', content: '1NF fixes repeating groups inside one field. Second and third normal form look at how non-key fields relate to the primary key itself, at an introductory level.' },
      { type: 'table', caption: 'loan_items · A composite key, with a partial dependency', columns: ['loan_id', 'book_id', 'book_title', 'member_name'], rows: [['L601', '101', 'The River Journey', 'Sam Chen'], ['L601', '103', 'The Hidden Garden', 'Sam Chen'], ['L602', '102', 'A Map of Stars', 'Ada Okafor']] },
      { type: 'callout', title: 'Second normal form (2NF): no partial dependency', content: 'The primary key here is (loan_id, book_id) together. book_title depends only on book_id, and member_name depends only on loan_id — neither depends on the whole key. This is a partial dependency, and it violates 2NF.' },
      { type: 'text', content: 'The fix follows the same idea as the linking-table lessons: move book_title into books, keyed by book_id, and member_name into loans or members, keyed by loan_id or member_id, leaving loan_items to record only which books belong to which loan.' },
      { type: 'table', caption: 'loan_history · A 3NF example, with a transitive dependency', columns: ['loan_id', 'member_id', 'member_year_group'], rows: [['L601', 'M102', '10'], ['L602', 'M101', '10'], ['L603', 'M101', '10']] },
      { type: 'callout', title: 'Third normal form (3NF): no transitive dependency', content: 'Here, loan_id is the whole primary key. member_year_group does not depend on loan_id directly — it depends on member_id, which in turn depends on loan_id. This chain, loan_id → member_id → member_year_group, is a transitive dependency, and it violates 3NF.' },
      { type: 'text', content: 'The fix again follows a familiar pattern: member_year_group belongs in the members table, keyed by member_id, rather than repeated inside every loan row that mentions that member.' },
      { type: 'list', title: 'Introductory 2NF and 3NF checklist', items: ['Identify the whole primary key, not just part of it.', 'Ask whether each non-key field depends on the entire key (2NF).', 'Ask whether each non-key field depends directly on the key, rather than on another non-key field (3NF).', 'Move any field that fails these checks into the table where it truly belongs.'] },
      { type: 'callout', title: 'The books, members, and loans tables already satisfy this', content: 'book_title lives only in books, keyed by book_id. member_year_group lives only in members, keyed by member_id. loans stores only facts that depend on the whole loan_id: which book, which member, and which due date.' },
      { type: 'list', title: 'A safe way to split a table', items: ['Identify the repeated fact and the key it truly depends on.', 'Move that fact into the table identified by that key.', 'Leave the key behind as a foreign key so the records stay connected.', 'Check that a JOIN can reconstruct the information when it is needed.'] },
    ],
    exercises: [
      {
        id: 'find-partial-dependency', prompt: 'In loan_items, why does member_name violate 2NF?',
        options: [
          { id: 'depends-on-part-only', label: 'It depends only on loan_id, not on the whole (loan_id, book_id) key', feedback: 'Exactly. This is a partial dependency.' },
          { id: 'wrong-data-type-2nf', label: 'It uses the wrong data type', feedback: 'Data type isn’t the issue; which part of the key it depends on is.' },
          { id: 'missing-from-table', label: 'It shouldn’t be in the table at all', feedback: 'The fact is legitimate — it just belongs in a table keyed by loan_id or member_id, not repeated with each book.' },
        ],
        answer: 'depends-on-part-only', explanation: '2NF requires every non-key field to depend on the whole primary key. member_name depends only on loan_id, which is part of the composite key (loan_id, book_id) — a partial dependency.',
      },
      {
        id: 'fix-2nf', prompt: 'How would you resolve the 2NF violation in loan_items?',
        options: [
          { id: 'move-to-owning-table', label: 'Move book_title to books and member_name to loans or members, leaving loan_items to record only the book–loan pairing', feedback: 'Exactly. This removes the partial dependency.' },
          { id: 'delete-the-fields', label: 'Delete book_title and member_name entirely', feedback: 'The facts are still needed; they just belong in the table matching what they depend on.' },
          { id: 'add-more-key-columns', label: 'Add more columns to the primary key', feedback: 'Expanding the key doesn’t fix a partial dependency; moving the field to its owning table does.' },
        ],
        answer: 'move-to-owning-table', explanation: 'Resolving a partial dependency means moving the field to the table keyed by exactly what it depends on.',
      },
      {
        id: 'find-transitive-dependency', prompt: 'In loan_history, why does member_year_group violate 3NF?',
        options: [
          { id: 'depends-through-member', label: 'It depends on member_id, not directly on loan_id, the table’s primary key', feedback: 'Exactly. This is a transitive dependency.' },
          { id: 'depends-on-nothing', label: 'It doesn’t depend on anything', feedback: 'It does depend on something — member_id — just not directly on the primary key.' },
          { id: 'primary-key-wrong', label: 'loan_id is the wrong primary key for this table', feedback: 'loan_id is a valid primary key for loan_history; the issue is where member_year_group is stored.' },
        ],
        answer: 'depends-through-member', explanation: 'member_year_group depends on member_id, and member_id depends on loan_id — a transitive chain. 3NF asks that non-key fields depend directly on the key, not through another non-key field.',
      },
      {
        id: 'fix-3nf', prompt: 'How would you resolve the 3NF violation in loan_history?',
        options: [
          { id: 'move-to-members', label: 'Store member_year_group in the members table, keyed by member_id', feedback: 'Exactly. This removes the transitive dependency.' },
          { id: 'keep-as-is', label: 'Leave it as it is, since it is still correct data', feedback: 'The data can be correct and still create an update anomaly if a member changes year group and every loan row must be updated.' },
          { id: 'remove-member-id', label: 'Remove member_id from loan_history', feedback: 'member_id is a legitimate foreign key connecting the loan to its member; the year group is what needs to move.' },
        ],
        answer: 'move-to-members', explanation: 'Moving member_year_group into members, keyed by member_id, removes the transitive dependency and stores the fact exactly once.',
      },
      {
        id: 'library-schema-check', prompt: 'In the library schema used throughout this course, why does loans.book_id not violate 2NF or 3NF?',
        options: [
          { id: 'directly-depends', label: 'loan_id is the whole primary key of loans, and book_id depends directly on it, not through another field', feedback: 'Exactly. This satisfies both 2NF and 3NF.' },
          { id: 'no-foreign-keys-2nf', label: 'Because loans has no foreign keys at all', feedback: 'loans does use foreign keys, such as book_id and member_id; that alone doesn’t cause a normal-form violation.' },
          { id: 'small-table-2nf', label: 'Because loans is a small table', feedback: 'Table size doesn’t determine whether normal forms are satisfied; dependency structure does.' },
        ],
        answer: 'directly-depends', explanation: 'loans has a single-column primary key, loan_id, and each of its fields, including book_id, depends directly on that whole key — satisfying both 2NF and 3NF.',
      },
      {
        kind: 'matching', id: 'match-violation-to-normal-form', prompt: 'Match each problem to the normal form it violates.',
        pairs: [
          { id: 'repeating-group-violation', left: 'A single field stores a comma-separated list of several authors', right: 'First normal form (1NF)' },
          { id: 'partial-dependency-violation', left: 'A field depends on only part of a composite primary key', right: 'Second normal form (2NF)' },
          { id: 'transitive-dependency-violation', left: 'A field depends on another non-key field instead of on the primary key', right: 'Third normal form (3NF)' },
        ],
        explanation: '1NF is about atomic values within a field. 2NF asks whether a field depends on the whole primary key. 3NF asks whether a field depends directly on the key, rather than through another non-key field.',
      },
    ],
  },
  {
    id: 'entities-and-attributes', moduleId: 'er-modelling', title: 'Entities, attributes, and diagrams',
    description: 'See how a table becomes a box in an entity-relationship diagram.',
    objective: 'Recognize an entity, an attribute, and a relationship line in an ER diagram.',
    duration: '7 min', prerequisite: 'second-third-normal-form', xp: 20,
    sections: [{ title: 'Draw an entity', start: 0 }, { title: 'Attributes and relationships', start: 3 }, { title: 'Make it readable', start: 6 }],
    blocks: [
      { type: 'text', content: 'We have been reading tables directly. An ER diagram gives the same information a different shape: a box for each kind of thing, with lines showing how the boxes connect. This lesson introduces that shape before the next lesson asks you to build one.' },
      { type: 'table', caption: 'books · The table view you already know', columns: ['book_id', 'title', 'publication_year'], rows: [['101', 'The River Journey', '2021'], ['102', 'A Map of Stars', '2019']] },
      { type: 'callout', title: 'The same table, drawn as an entity', content: 'An entity box represents the whole books table — every book, not just one row. Its name goes at the top of the box.' },
      { type: 'list', title: 'What a diagram box contains', items: ['The entity’s name at the top, such as Book.', 'A list of its attributes below the name, such as book_id, title, and publication_year.', 'No individual rows or values — a box represents the whole entity, not one record.'] },
      { type: 'table', caption: 'Attributes are the same fields you already know', columns: ['Table view', 'Diagram view'], rows: [['A column: book_id', 'An attribute: book_id'], ['A column: title', 'An attribute: title'], ['A column: publication_year', 'An attribute: publication_year']] },
      { type: 'callout', title: 'Lines represent relationships', content: 'A line drawn between two entity boxes represents a relationship between them — the same one-to-one, one-to-many, or many-to-many relationships already covered. The diagram does not introduce a new kind of relationship; it draws the ones you already know.' },
      { type: 'text', content: 'For example, a line between Book and Author labeled “many-to-many” means exactly what it meant in the Relationships module: one book can have many authors, and one author can write many books. The diagram is a picture of that same fact, not a new rule to learn.' },
      { type: 'tip', title: 'What a diagram leaves out', content: 'An ER diagram at this level does not show individual records, exact data types, or sample values — it shows the shape of the data: what entities exist, what attributes they have, and how they connect.' },
      { type: 'list', title: 'Make the diagram easy to read', items: ['Use a singular noun for each entity, such as Book or Member.', 'Include the identifying attribute so each entity has a clear key.', 'Keep attributes inside their entity and relationship lines between entities.', 'Use the same names in the diagram and the schema to avoid translation errors.'] },
    ],
    exercises: [
      {
        id: 'entity-represents-what', prompt: 'What does a Book entity box in an ER diagram represent?',
        options: [
          { id: 'whole-entity', label: 'Every book — the whole books table', feedback: 'Exactly. An entity box represents the entire books table.' },
          { id: 'one-book', label: 'One specific book', feedback: 'One row would be one specific book. The box represents the entire books table.' },
          { id: 'the-database', label: 'The entire database', feedback: 'The database can hold many entities. This box represents only the books entity.' },
        ],
        answer: 'whole-entity', explanation: 'An entity box represents a whole kind of thing — every book — not a single record or the whole database.',
      },
      {
        id: 'attribute-in-diagram', prompt: 'In an ER diagram, what does an attribute listed inside an entity box correspond to?',
        options: [
          { id: 'a-field', label: 'A field or column, such as title or publication_year', feedback: 'Exactly. An attribute is the same idea as a column in the table view.' },
          { id: 'a-relationship', label: 'A relationship to another entity', feedback: 'A relationship is shown as a line between two boxes, not as an item listed inside one box.' },
          { id: 'another-entity', label: 'A separate entity', feedback: 'An attribute belongs to one entity; it is not an entity of its own.' },
        ],
        answer: 'a-field', explanation: 'An attribute inside an entity box is a field, the same idea as a column in the table view.',
      },
      {
        id: 'reading-attribute-list', prompt: 'A Book entity box lists book_id, title, and publication_year beneath its name. What are these three items?',
        options: [
          { id: 'its-attributes', label: 'The attributes of the Book entity', feedback: 'Exactly. These are the fields every book record has.' },
          { id: 'three-records', label: 'Three separate book records', feedback: 'A record would be one specific book’s data. These three items are attributes shared by every book.' },
          { id: 'three-entities', label: 'Three separate entities', feedback: 'These are fields inside one entity, not entities of their own.' },
        ],
        answer: 'its-attributes', explanation: 'The items listed inside an entity box are its attributes — the fields every record of that entity has.',
      },
      {
        id: 'line-meaning', prompt: 'What does a line connecting two entity boxes represent?',
        options: [
          { id: 'a-relationship-line', label: 'A relationship between the two entities', feedback: 'Exactly. A line pictures a relationship between two entities.' },
          { id: 'a-shared-attribute', label: 'An attribute shared by both entities', feedback: 'Attributes are listed inside a box. A line between boxes shows a relationship, not a shared field.' },
          { id: 'a-merge', label: 'That the two entities are merged into one', feedback: 'The entities stay separate; the line only shows that they are related.' },
        ],
        answer: 'a-relationship-line', explanation: 'A line between two entity boxes represents a relationship between them — the same relationships already covered, drawn as a picture.',
      },
      {
        id: 'cardinality-carries-over', prompt: 'A line between Book and Author is labeled “many-to-many.” What does this label mean?',
        options: [
          { id: 'same-meaning', label: 'The same thing it meant in the Relationships module: one book can have many authors, and one author can write many books', feedback: 'Exactly. A diagram pictures the same relationship rules already learned.' },
          { id: 'new-diagram-rule', label: 'A new rule that only applies inside diagrams', feedback: 'Cardinality doesn’t change meaning inside a diagram — it’s the same relationship, just drawn instead of described.' },
          { id: 'exact-count', label: 'That every book has exactly the same number of authors', feedback: 'Many-to-many describes the shape of the relationship, not a specific count.' },
        ],
        answer: 'same-meaning', explanation: 'A diagram doesn’t introduce new relationship rules — it pictures the same one-to-one, one-to-many, and many-to-many relationships already learned.',
      },
    ],
  },
  {
    id: 'build-your-first-er-diagram', moduleId: 'er-modelling', title: 'Build your first ER diagram',
    description: 'Build four diagrams from relationships you already understand.',
    objective: 'Construct a relationship between two entities and choose its correct cardinality.',
    duration: '12 min', prerequisite: 'entities-and-attributes', xp: 20,
    sections: [{ title: 'Connect and label', start: 0 }, { title: 'Check the relationship', start: 2 }],
    blocks: [
      { type: 'text', content: 'You have seen what an entity box and a relationship line represent. Now it is time to build a few diagrams, each for a relationship you already worked out in an earlier lesson.' },
      { type: 'callout', title: 'Draw the relationship, then name it', content: 'Building a diagram has two steps: connect the two entities that are related, then choose the cardinality that describes their relationship.' },
      { type: 'list', title: 'A quick recap of cardinality', items: ['One-to-one: each side matches at most one record on the other side.', 'One-to-many: one record on one side can match many records on the other side.', 'Many-to-many: records on both sides can match many records on the other — usually needing a linking table, as book_authors did.'] },
      { type: 'list', title: 'Before you connect any pair', items: ['Decide whether the two entities shown are related at all.', 'Decide whether their relationship is one-to-one, one-to-many, or many-to-many.', 'A relationship line by itself is incomplete without a cardinality label.'] },
      { type: 'tip', title: 'Check and adjust your connection', content: 'Drag between entity boxes or use the “Connect” control; both do the same thing. Then say the relationship in both directions. “One member can have many loans” and “each loan belongs to one member” should both agree with the label.' },
    ],
    exercises: [
      {
        kind: 'er-construction', id: 'connect-member-and-loan',
        prompt: 'Connect Member and Loan, then choose the relationship they have.',
        entities: [
          { id: 'member', name: 'Member', attributes: ['member_id', 'name'] },
          { id: 'loan', name: 'Loan', attributes: ['loan_id', 'due_date'] },
        ],
        cardinalityOptions: ['One-to-one', 'One-to-many', 'Many-to-many'],
        correctCardinality: 'One-to-many',
        explanation: 'One member can have many loans, and each loan belongs to exactly one member — the same one-to-many relationship covered when loans first connected to members.',
      },
      {
        kind: 'er-construction', id: 'connect-member-and-card',
        prompt: 'Connect Member and Membership Card, then choose the relationship they have.',
        entities: [
          { id: 'member', name: 'Member', attributes: ['member_id', 'name'] },
          { id: 'card', name: 'Membership Card', attributes: ['card_id', 'issued_on'] },
        ],
        cardinalityOptions: ['One-to-one', 'One-to-many', 'Many-to-many'],
        correctCardinality: 'One-to-one',
        explanation: 'Each member holds exactly one active membership card, and each card belongs to exactly one member — the same one-to-one relationship covered when membership cards were introduced.',
      },
      {
        kind: 'er-construction', id: 'connect-book-and-author',
        prompt: 'Connect Book and Author, then choose the relationship they have.',
        entities: [
          { id: 'book', name: 'Book', attributes: ['book_id', 'title', 'publication_year'] },
          { id: 'author', name: 'Author', attributes: ['author_id', 'name'] },
        ],
        cardinalityOptions: ['One-to-one', 'One-to-many', 'Many-to-many'],
        correctCardinality: 'Many-to-many',
        explanation: 'One book can have many authors, and one author can write many books — this is the same many-to-many relationship book_authors already models.',
      },
      {
        kind: 'er-construction', id: 'connect-book-and-loan',
        prompt: 'Connect Book and Loan, then choose the relationship they have over time.',
        entities: [
          { id: 'book', name: 'Book', attributes: ['book_id', 'title'] },
          { id: 'loan', name: 'Loan', attributes: ['loan_id', 'book_id', 'due_date'] },
        ],
        cardinalityOptions: ['One-to-one', 'One-to-many', 'Many-to-many'],
        correctCardinality: 'One-to-many',
        explanation: 'One book can appear in many loan records over time, while each loan refers to exactly one book. loans.book_id places the foreign key on the many side.',
      },
    ],
  },
  {
    id: 'write-your-first-query', moduleId: 'sql-basics', title: 'Write your first query',
    description: 'Select, filter, and order rows from the practice dataset.',
    objective: 'Write a SELECT query using FROM, WHERE, and ORDER BY.',
    duration: '12 min', prerequisite: 'build-your-first-er-diagram', xp: 20,
    sections: [{ title: 'Select columns', start: 0 }, { title: 'Filter rows', start: 5 }, { title: 'Sort and debug', start: 7 }],
    blocks: [
      { type: 'text', content: 'Every table you have studied so far can be queried directly with SQL. A query describes what you want; the database decides how to fetch it.' },
      { type: 'table', caption: 'books · The practice dataset', columns: ['book_id', 'title', 'publication_year'], rows: [['101', 'The River Journey', '2021'], ['102', 'A Map of Stars', '2019'], ['103', 'The Hidden Garden', '2023']] },
      { type: 'table', caption: 'loans · A second table to query', columns: ['loan_id', 'book_id', 'member_id', 'due_date'], rows: [['L501', '101', 'M102', '2026-09-18'], ['L502', '103', 'M101', '2026-09-20'], ['L503', '102', 'M101', '2026-09-22']] },
      { type: 'callout', title: 'SELECT and FROM', content: 'Every query starts by naming which columns you want (SELECT) and which table they come from (FROM). SELECT title, publication_year FROM books; returns just those two columns for every book.' },
      { type: 'text', content: 'A query does not need to return every column, and it does not need to return them in the table’s original order — it returns exactly the columns you list, in the order you list them.' },
      { type: 'callout', title: 'WHERE narrows the rows', content: 'SELECT and FROM decide which columns to return; WHERE decides which rows. SELECT loan_id FROM loans WHERE member_id = \'M101\'; returns only the loans belonging to that one member.' },
      { type: 'list', title: 'Comparing values in WHERE', items: ['Text values are written in single quotes, such as \'M101\'.', 'Numbers are written without quotes, such as 2021.', 'WHERE is checked one row at a time; a row is included only if the condition is true for that row.'] },
      { type: 'callout', title: 'ORDER BY controls the sequence', content: 'Without ORDER BY, a query does not promise any particular row order. Adding ORDER BY due_date returns the same rows sorted from earliest to latest due date.' },
      { type: 'callout', title: 'ASC or DESC chooses the direction', content: 'ORDER BY due_date uses ascending order by default, from earliest to latest. Add DESC for the reverse: ORDER BY due_date DESC. The direction changes presentation, not which rows match the query.' },
      { type: 'list', title: 'Build and debug one clause at a time', items: ['Start with SELECT and FROM, then run the query.', 'Add WHERE and confirm the remaining rows.', 'Add ORDER BY last and check the sequence.', 'Read an error from the named clause instead of rewriting the whole query at once.'] },
      { type: 'text', content: 'These four keywords — SELECT, FROM, WHERE, and ORDER BY — combine into most of the queries you will write. Each challenge below starts with a working query; edit it to match the prompt, then run it.' },
    ],
    exercises: [
      {
        kind: 'sql-query', id: 'select-title-and-year',
        prompt: 'Books need their title and publication year only. Write a query that selects just those two columns, in that order, from books.',
        starterQuery: 'SELECT *\nFROM books;',
        orderMatters: false,
        expectedResult: [['The River Journey', '2021'], ['A Map of Stars', '2019'], ['The Hidden Garden', '2023']],
        explanation: 'SELECT title, publication_year FROM books; returns just those two columns, in that order, for every book — row order is not being tested here.',
      },
      {
        kind: 'sql-query', id: 'where-member-loans',
        prompt: 'Find every loan that belongs to member M101. Select loan_id and due_date, in that order, from loans.',
        starterQuery: 'SELECT *\nFROM loans;',
        orderMatters: false,
        expectedResult: [['L502', '2026-09-20'], ['L503', '2026-09-22']],
        explanation: 'SELECT loan_id, due_date FROM loans WHERE member_id = \'M101\'; keeps only the rows where member_id matches, then returns those two columns.',
      },
      {
        kind: 'sql-query', id: 'order-loans-by-due-date',
        prompt: 'List every loan’s loan_id and due_date, ordered from the earliest due date to the latest.',
        starterQuery: 'SELECT *\nFROM loans;',
        orderMatters: true,
        expectedResult: [['L501', '2026-09-18'], ['L502', '2026-09-20'], ['L503', '2026-09-22']],
        explanation: 'SELECT loan_id, due_date FROM loans ORDER BY due_date; sorts the rows by due_date — this challenge checks the order, not only which rows are returned.',
      },
      {
        kind: 'sql-query', id: 'filter-and-order-member-loans',
        prompt: 'Find member M101’s loans and list loan_id with due_date from latest due date to earliest.',
        starterQuery: "SELECT loan_id, due_date\nFROM loans\nWHERE member_id = 'M101';",
        orderMatters: true,
        expectedResult: [['L503', '2026-09-22'], ['L502', '2026-09-20']],
        explanation: "SELECT loan_id, due_date FROM loans WHERE member_id = 'M101' ORDER BY due_date DESC; combines filtering and reverse ordering in one query.",
      },
    ],
  },
  {
    id: 'query-related-tables', moduleId: 'sql-relationships', title: 'Query related tables',
    description: 'Join loans and books to answer a real question.',
    objective: 'Write a query that joins two tables, with and without a WHERE filter.',
    duration: '12 min', prerequisite: 'write-your-first-query', xp: 20,
    sections: [{ title: 'Join related records', start: 0 }, { title: 'Read the reference tables', start: 2 }, { title: 'Filter and extend joins', start: 7 }],
    blocks: [
      { type: 'text', content: 'A query is not limited to one table. JOIN connects rows from two tables using the same foreign-key relationship already covered — no new relationship concept, just a new way to read one.' },
      { type: 'callout', title: 'JOIN follows a foreign key', content: 'SELECT loan_id, title FROM loans JOIN books ON loans.book_id = books.book_id; matches each loan to the book it references, using exactly the relationship loans.book_id already points to.' },
      { type: 'table', caption: 'loans · Each row already points to a book', columns: ['loan_id', 'book_id', 'member_id', 'due_date'], rows: [['L501', '101', 'M102', '2026-09-18'], ['L502', '103', 'M101', '2026-09-20'], ['L503', '102', 'M101', '2026-09-22']] },
      { type: 'table', caption: 'books · The referenced book records', columns: ['book_id', 'title', 'publication_year'], rows: [['101', 'The River Journey', '2021'], ['102', 'A Map of Stars', '2019'], ['103', 'The Hidden Garden', '2023']] },
      { type: 'table', caption: 'members · The referenced member records', columns: ['member_id', 'name', 'year_group'], rows: [['M101', 'Ada Okafor', '10'], ['M102', 'Sam Chen', '10'], ['M103', 'Ada Okafor', '11']] },
      { type: 'text', content: 'The ON clause states which columns must match. Here, loans.book_id must equal books.book_id — the same foreign-key relationship taught when loans first connected to books.' },
      { type: 'list', title: 'Reading a JOIN', items: ['Start with the two tables named after FROM and JOIN.', 'The ON clause is the matching rule, usually a foreign key equal to the primary key it references.', 'The result has one row per matching pair, combining columns from both tables.'] },
      { type: 'callout', title: 'JOIN and WHERE work together', content: 'A JOIN can still be filtered with WHERE, exactly like a single-table query. Combine them to answer a more specific question, such as which books one particular member currently has on loan.' },
      { type: 'tip', title: 'Use table names when a column could be ambiguous', content: 'Both loans and books contain book_id. Writing loans.book_id and books.book_id makes the matching rule explicit. Qualified names also help when selecting fields that share a name across tables.' },
      { type: 'list', title: 'Build a longer join safely', items: ['Join the first two tables and inspect the result.', 'Add the next JOIN using its own key match.', 'Select only the columns needed for the question.', 'Filter or order the combined rows after the relationships are correct.'] },
      { type: 'text', content: 'Each challenge below starts with a working join; edit it to match the prompt, then run it.' },
    ],
    exercises: [
      {
        kind: 'sql-query', id: 'join-loans-and-books',
        prompt: 'List each loan’s loan_id together with the title of the book that was borrowed. Select loan_id and title, in that order, by joining loans and books.',
        starterQuery: 'SELECT *\nFROM loans\nJOIN books ON loans.book_id = books.book_id;',
        orderMatters: false,
        expectedResult: [['L501', 'The River Journey'], ['L502', 'The Hidden Garden'], ['L503', 'A Map of Stars']],
        explanation: 'SELECT loan_id, title FROM loans JOIN books ON loans.book_id = books.book_id; matches each loan to its book using the same foreign key already covered, then returns those two columns.',
      },
      {
        kind: 'sql-query', id: 'join-and-filter-member',
        prompt: 'List the loan_id and title of every book currently on loan to member M101, by joining loans and books, then filtering to that member.',
        starterQuery: 'SELECT *\nFROM loans\nJOIN books ON loans.book_id = books.book_id\nWHERE loans.member_id = \'M101\';',
        orderMatters: false,
        expectedResult: [['L502', 'The Hidden Garden'], ['L503', 'A Map of Stars']],
        explanation: 'Joining loans to books gives each loan its book title, and WHERE loans.member_id = \'M101\' narrows the result to that member’s loans, just like WHERE did in a single-table query.',
      },
      {
        kind: 'sql-query', id: 'join-loans-and-members',
        prompt: 'List each loan_id with the name of the member who borrowed it by joining loans and members.',
        starterQuery: 'SELECT *\nFROM loans\nJOIN members ON loans.member_id = members.member_id;',
        orderMatters: false,
        expectedResult: [['L501', 'Sam Chen'], ['L502', 'Ada Okafor'], ['L503', 'Ada Okafor']],
        explanation: 'SELECT loan_id, name FROM loans JOIN members ON loans.member_id = members.member_id; follows the member foreign key and returns the borrower for each loan.',
      },
      {
        kind: 'sql-query', id: 'join-three-tables',
        prompt: 'Build a complete loan summary with loan_id, member name, and book title. Join loans to members and books, then order by loan_id.',
        starterQuery: 'SELECT loan_id\nFROM loans\nJOIN members ON loans.member_id = members.member_id;',
        orderMatters: true,
        expectedResult: [['L501', 'Sam Chen', 'The River Journey'], ['L502', 'Ada Okafor', 'The Hidden Garden'], ['L503', 'Ada Okafor', 'A Map of Stars']],
        explanation: 'Join members through loans.member_id and books through loans.book_id, select loan_id, name, and title, then ORDER BY loan_id. Building the joins one at a time keeps the query understandable.',
      },
    ],
  },
]

export const futureModules: string[] = []
export function getLesson(id: string) {
  const lesson = lessons.find((item) => item.id === id)
  if (!lesson) throw new Error('This lesson is not available.')
  return lesson
}
