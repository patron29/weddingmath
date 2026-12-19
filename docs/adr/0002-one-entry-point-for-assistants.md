# 0002. One entry point for AI assistants

- Status: Accepted
- Date: 2026-12-19
- Deciders: the project owner

## Context

AI coding assistants do part of the work here, and each looks for its
instructions in its own file: Claude Code reads `CLAUDE.md`, other tools read
`AGENTS.md`. Separate instructions per assistant drift apart. `next dev` also
writes its own blocks into `AGENTS.md`.

## Decision

We will keep one set of instructions. `SKILLS.md` is the entry point, and the
rules, agents, prompts and skills live once under `.skills/`. `CLAUDE.md` and
`AGENTS.md` only lead there. `.skills/scripts/sync.py` copies skills and agents
to `.claude/`, where Claude Code looks for them, and
`.skills/scripts/validate.py` checks the whole system, as a gate and in CI.

## Consequences

- A rule is changed in one place and reaches every assistant.
- Edits go to `.skills/`, never to a copy under `.claude/`.
- Another assistant needs an adapter file and an entry under `assistants` in
  `.skills/config.yaml`. Gemini CLI is switched off there.

## Alternatives considered

- **Full instructions in each assistant's file.** No copies, but the files
  drift and nothing can check that they agree.
- **Symbolic links instead of copies.** Not every platform keeps them, and a
  broken link fails silently.
