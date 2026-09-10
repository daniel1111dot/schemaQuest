# SchemaQuest

SchemaQuest is a focused learning app that teaches database design and SQL through short explanations, practical challenges, helpful feedback, and visible progression.

## Current product slice

The first milestone includes:

- a responsive public landing page with a database-specific visual identity
- an honest new-learner dashboard and learning path
- two introductory database lessons
- reusable teaching, example-table, question, and feedback components
- retryable multiple-choice checks
- one-time completion rewards and prerequisite unlocking
- local demo progress when signed out
- Supabase email/password accounts with isolated, database-backed attempts and progress

Future modules shown in the interface are explicitly labeled as upcoming.
The interface uses locally hosted DM Sans and Phosphor icons. `/` is the public landing page, while `/dashboard` is the learner home.

## Local setup

Requirements: Node.js 24+ and pnpm.

1. Install dependencies with `pnpm install`.
2. Copy `.env.example` to `.env.local`.
3. Add the Supabase project URL and publishable key. Never put a secret or service-role key in a `NEXT_PUBLIC_` variable.
4. Start the app with `pnpm dev`.
5. Open `http://localhost:3001`.

This checkout is already linked to the hosted SchemaQuest Supabase project locally. Supabase link metadata and `.env.local` are ignored by source control.

## Database

The migration in `supabase/migrations` creates:

- learner profiles
- published lesson metadata
- private answer keys
- submitted attempts
- lesson progress
- row-level security policies
- database functions that validate answers and commit progress atomically

Apply future migrations with `pnpm dlx supabase db push` after linking the intended project. Always inspect migration changes before applying them.

## Verification

- `pnpm exec tsc --noEmit` checks TypeScript.
- `pnpm run build` creates the production bundle using Next.js’s Webpack builder.
- `pnpm run verify:supabase` runs destructive-to-test-data-only hosted checks using temporary accounts and deletes them afterward. It requires `SUPABASE_SERVICE_ROLE_KEY` in the process environment. Use a new-format `sb_secret_...` key from a secure environment; never commit or print it.

The hosted verification covers authentication, prerequisite enforcement, wrong and correct answers, retry-safe submissions, repeat-safe completion, direct-write denial, and account isolation.
