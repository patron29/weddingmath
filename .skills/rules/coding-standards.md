# Coding standards

Style, naming and the habits that keep this codebase easy to change. The
first section holds for any language. The last section is where this
project records its own conventions.

## Style and naming

- **CS-01** — The formatter and linter configuration in the repository is
  the authority on style. Run them; do not argue with them, and do not
  hand-format against them.
- **CS-02** — Match the file you are in: its naming, its layout, its error
  handling, its test style. Consistency with neighbours beats personal
  preference.
- **CS-03** — Name things for what they mean in the problem, not for their
  type or their history. Spell words out. Use the unit in the name when a
  number has one (`timeoutMs`, `price_cents`).
- **CS-04** — Never weaken a compiler, type-checker or linter setting. A
  suppression is a last resort, covers one line, and carries a comment
  saying why it is safe.

## Structure

- **CS-05** — A function does one thing. Keep decisions (pure code) apart
  from actions (network, disk, clock, database) so the decisions can be
  tested without the actions.
- **CS-06** — Check data where it enters the system: requests, files,
  environment, third-party responses. Check its type, its size and its
  range. Past that boundary, trust the types.
- **CS-07** — Handle an error where something useful can be done about it.
  Never swallow one. An empty `catch` or a bare `except` needs a comment
  that says why ignoring it is correct.
- **CS-08** — Anything that can be retried or delivered twice must be safe
  to run twice. A check followed by a write on shared state needs a guard:
  a unique constraint, a transaction or a conditional update.
- **CS-09** — Set a timeout on every call that leaves the process.
- **CS-10** — Configuration comes from the environment or a config file,
  never from constants scattered through the code. No value that differs
  between environments is hard-coded.

## Values that are easy to get wrong

- **CS-11** — Money that is charged is an integer count of cents, with its
  currency. Never floating point. Calculator estimates follow CS-21.
  Formatting happens at display time only.
- **CS-12** — Store instants in UTC and convert at the edge. Name the time
  zone whenever a calendar date depends on one. Ranges are half-open: start
  included, end excluded.
- **CS-13** — Build SQL, shell commands, HTML and file paths with the
  library's safe interface (parameters, argument lists, escaping, path
  joins), never by gluing strings together (see SEC-04).

## Hygiene

- **CS-14** — No dead code, commented-out code, debug output or stray
  `TODO` without an owner in a commit.
- **CS-15** — A comment says why, not what. When you change code, fix or
  delete the comments it makes untrue.
- **CS-16** — Add a dependency only when the standard library and existing
  dependencies cannot reasonably do the job. Say why in the commit message.
  Commit the lockfile.
- **CS-17** — Logs carry a scope and an identifier, never a secret and never
  personal data (see SEC-12).
- **CS-18** — Do not change a public interface (an API route, a command, a
  file format, a database column other code reads) without updating every
  caller and recording it in `CHANGELOG.md`.

## This project's conventions

- **CS-19** — TypeScript with `strict` on (`tsconfig.json`); ESLint is set up
  in `eslint.config.mjs`. No errors, and no new warnings. This Next.js version
  differs from what you may remember: read the guide for what you use in
  `node_modules/next/dist/docs/` first.
- **CS-20** — Pages and API routes are in `src/app/`, shared logic in
  `src/lib/`, components in `src/components/`. Import across folders with the
  `@/` alias.
- **CS-21** — Every formula is a pure function in `src/lib/calc.ts`; pages and
  components call it and never repeat the math. It takes and returns dollars
  as plain numbers, rounds only the results (`round2`) and throws `RangeError`
  on invalid input. `formatUsd` is for display only. The price charged is
  integer cents: `priceCents` in `src/lib/toolkit.ts`.
- **CS-22** — An API error is JSON `{ "error": string }` with the fitting
  status and a message a visitor can act on. Details go to `console.error` on
  the server.
- **CS-23** — The site's own address comes only from `siteUrl()` in
  `src/lib/site-url.ts`. Pages are built ahead of time, so a changed setting
  needs a redeploy.
- **CS-24** — A new calculator is added in every place that lists them:
  `src/app/calculators/[slug]/page.tsx`, the lists in
  `src/app/calculators/page.tsx` and `src/app/page.tsx`, and `CALC_SLUGS` in
  `src/app/sitemap.ts`.
- **CS-25** — The shares in `DEFAULT_ALLOCATION` (`src/lib/calc.ts`) add up
  to 100. Change one and adjust another; the test in `src/lib/calc.test.ts`
  checks the total.
