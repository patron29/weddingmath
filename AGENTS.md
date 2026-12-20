# Instructions for AI coding agents

Read these before doing anything else in this repository, in this order:

1. [SKILLS.md](SKILLS.md): the table of contents. It lists the commands,
   the gates every change must pass, and every rule, agent, prompt, skill
   and document.
2. [.skills/rules/agent-conduct.md](.skills/rules/agent-conduct.md): how to
   work here. It applies to every task.

Before a change, also read the other files in [.skills/rules/](.skills/rules)
that cover it.

The rules live there and not here, so they cannot drift apart. `next dev`
writes the blocks below.

Skills are in [.skills/prompts/skills/](.skills/prompts/skills), one folder
each. Read a skill's `SKILL.md` when the task matches its line in `SKILLS.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
