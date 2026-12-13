# Testing guidelines — WeddingMath

## Test placement (required)

- Every service module has a co-located test next to it
  (example: `src/lib/*.ts` → `*.test.ts`; components → `*.test.tsx`).
- New or changed logic ships its test in the same change.

## Runner setup and available mocks

- Runner config (`jest.config.ts`): environment, roots, transform,
  module-name mocks, setup files.
- List each mock and what it stands in for (assets, CSS, framework
  components, server-only imports, router hooks).
- Coverage: what `npm run test:coverage` collects and excludes, and where
  reports go.

## What to cover per area

- Services: unit-test the module through its public contract.
- Components/UI: rendered output, links, key interactions, states.
- Routes/APIs: validation errors, auth gates, not-found, conflicts,
  rate limits, and the happy path with exact response shapes.
- Scheduled jobs: auth gate per job (unauthorized when the secret is
  missing/wrong, fail-closed when unset) plus handler branches.

## Baseline

- Baseline (verified 2026-12-12): **Jest suite in src/lib (calc), run with npm test.**
  Run the full gate before submitting: `npm test`, `npm run build`,
  `npm run lint` — all must pass.
- Keep the baseline green — do not delete or skip tests to make a suite
  pass.

## Integration tests

- Where end-to-end flow tests live, what they drive, and when they run
  (example: `src/app/api/__tests__/booking-funnel.integration.test.ts`,
  runs with `npm test`). Extend the existing harness; do not add a
  second one.

## Skipped-test policy

- Skips are exceptional: each needs an owner-confirmed reason recorded
  next to it. List intentional skips here with their tracking issue.
