// Shared seed dataset for every SQL practice exercise — the exact identifiers already
// taught throughout the course (books 101–103, members M101–M103, loans L501–L503).
// Used both by the in-browser sandbox (components/sql-sandbox.tsx) and the content
// generation script (scripts/generate-sql-answers.mjs) that computes each exercise's
// expected result, so the seed data is defined in exactly one place.
export const SQL_SANDBOX_SEED = `
create table books (
  book_id integer primary key,
  title text not null,
  publication_year integer not null
);
create table members (
  member_id text primary key,
  name text not null,
  year_group integer not null
);
create table loans (
  loan_id text primary key,
  book_id integer not null references books(book_id),
  member_id text not null references members(member_id),
  due_date text not null
);

insert into books (book_id, title, publication_year) values
  (101, 'The River Journey', 2021),
  (102, 'A Map of Stars', 2019),
  (103, 'The Hidden Garden', 2023);

insert into members (member_id, name, year_group) values
  ('M101', 'Ada Okafor', 10),
  ('M102', 'Sam Chen', 10),
  ('M103', 'Ada Okafor', 11);

insert into loans (loan_id, book_id, member_id, due_date) values
  ('L501', 101, 'M102', '2026-09-18'),
  ('L502', 103, 'M101', '2026-09-20'),
  ('L503', 102, 'M101', '2026-09-22');
`
