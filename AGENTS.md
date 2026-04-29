# AGENTS.md

This file provides guidance to Codex when working in this repository.

## Overview

Hermes Managed Agents is an API-first managed agent runtime for Hermes Agent. It should share the managed-service shape of `openclaw-managed-agents`, but it must be Hermes-native: Hermes state, Hermes toolsets, Hermes API server, Hermes approvals, and Hermes subagent semantics.

Do not copy OpenClaw-specific runtime assumptions unless they are deliberately abstracted and renamed.

## Common Commands

Package manager is pnpm. Node `>=22.14.0`.

```bash
pnpm install
pnpm build
pnpm dev
pnpm start
pnpm lint
pnpm test
```

## Architecture Direction

Target runtime stack:

1. Stateless Hono/TypeScript orchestrator.
2. Docker container pool for one Hermes container per active session.
3. Hermes runtime image with the API server enabled on an internal Docker network.
4. Hermes session continuity via `X-Hermes-Session-Id`.
5. Durable session/event reads from Hermes `state.db` plus structured live events from `/v1/runs` where needed.

## Core Invariants

1. **One live Hermes container per active session.** Containers are compute caches; sessions are durable.
2. **Hermes is the runtime source of truth.** Do not invent a fake Pi JSONL layer to make Hermes look like OpenClaw.
3. **Events need a Hermes reader.** Public events should be projected from Hermes `state.db` and live run streams, not from OpenClaw JSONL paths.
4. **Control plane is explicit.** Cancellation, approvals, and subagent delegation require Hermes-native bridges.
5. **Subagents must be a product decision.** Hermes native `delegate_task` creates in-process child agents. If the managed API promises first-class subagent sessions, replace or wrap that behavior deliberately.

## Things To Avoid

- Do not use OpenClaw headers such as `x-openclaw-session-key` in Hermes runtime code.
- Do not depend on `/readyz` unless the Hermes runtime image provides it intentionally.
- Do not import `PiJsonlEventReader` patterns as the default event architecture.
- Do not hide unsupported features behind silent no-ops. Use explicit capability flags or clear errors.
- Do not add broad abstractions before the Hermes runtime path proves what it needs.
