# Changelog

Every change a user or operator could notice is recorded here, newest
first. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Add new entries under `[Unreleased]`, in the group they belong to: Added,
Changed, Deprecated, Removed, Fixed or Security.

## [Unreleased]

### Changed

- On a wide screen the headline and the inputs sit beside the answer, so the result shows
  without scrolling, and it stays in view while you fill in a long form.
- A button that cannot be used yet is grey instead of faded.
- Plainer wording on the home, calculator and toolkit pages.
- New design for every page, built around where the budget goes. The calculator comes
  first and its answer is drawn as well as written.

### Fixed

- **Savings Plan** rounds the monthly and weekly amounts up to the next dollar, so saving
  them reaches the goal.
- A budget with cents is split without a few cents going missing. The buffer takes them.
- **Quote Comparison** says "on budget" when the difference is only cents. It used to say
  "over budget by $0".
- An amount that rounds to zero is shown as `$0`, not `-$0`.

### Security

- Every page is sent with a content security policy and other browser security headers.
- Checkout attempts are limited to 10 per IP address per minute, counted per server instance.
- `npm audit` reports 0 findings. Next.js is 16.5.3.

### Added

- Links to the site show a picture when shared.
- Tests for every page, component, API route and function in `src/`. CI fails when test
  coverage drops below the limits in `jest.config.ts`.
- **Quote Comparison** calculator: real quotes next to the typical split of the budget.
- Calculators keep their numbers in the address, after the `#`, so a reload or a copied
  link opens the same calculation. The numbers are not sent to the server.
- Version 2 of the agent system (agentic-scaffold 2.1.0): `SKILLS.md` is the
  single entry point for AI coding assistants, with this project's rules,
  agents, prompts and skills under `.skills/` and a validator that checks them.
