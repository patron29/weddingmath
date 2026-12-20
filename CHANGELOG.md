# Changelog

Every change a user or operator could notice is recorded here, newest
first. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Add new entries under `[Unreleased]`, in the group they belong to: Added,
Changed, Deprecated, Removed, Fixed or Security.

## [Unreleased]

### Changed

- New design for every page, built around where the budget goes. The calculator comes
  first and its answer is drawn as well as written.

### Added

- **Quote Comparison** calculator: real quotes next to the typical split of the budget.
- Calculators keep their numbers in the address, after the `#`, so a reload or a copied
  link opens the same calculation. The numbers are not sent to the server.
- Version 2 of the agent system (agentic-scaffold 2.1.0): `SKILLS.md` is the
  single entry point for AI coding assistants, with this project's rules,
  agents, prompts and skills under `.skills/` and a validator that checks them.
