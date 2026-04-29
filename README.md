# Hermes Managed Agents

API-first managed agent runtime for [Hermes Agent](https://github.com/NousResearch/hermes-agent).

This project is the Hermes-native sibling of [`openclaw-managed-agents`](https://github.com/stainlu/openclaw-managed-agents): same managed-service shape, but built around Hermes' runtime model instead of OpenClaw/Pi internals.

## Status

Initial scaffold. The repo exists so we can develop the Hermes backend in the right place instead of forcing Hermes through OpenClaw-specific assumptions.

Target shape:

- **Agent**: reusable Hermes agent template: model, instructions, Hermes toolsets, MCP servers, permission policy.
- **Environment**: container/runtime settings: packages, networking, workspace, credentials.
- **Session**: durable conversation handle backed by Hermes state, with one live container while active.
- **Event**: normalized session timeline exposed over REST/SSE.

## Why Separate From OpenClaw Managed Agents

`openclaw-managed-agents` depends on OpenClaw-specific contracts: Pi JSONL, `/readyz`, OpenClaw gateway WebSocket RPC, OpenClaw headers, plugin approvals, and `openclaw-call-agent` subagents.

Hermes has different primitives:

- `HERMES_HOME` and `state.db` for durable state.
- `gateway/platforms/api_server.py` for OpenAI-compatible HTTP.
- Hermes toolsets such as `hermes-api-server`, `terminal`, `file`, `web`, `browser`, `skills`, and `delegation`.
- Hermes approval and delegation semantics.

This repo should integrate those directly instead of pretending Hermes is OpenClaw.

## Development

Requires Node `>=22.14.0` and pnpm.

```bash
pnpm install
pnpm build
pnpm dev
pnpm start
```

The current server is a placeholder health endpoint while the runtime adapter is implemented.

## Planned Architecture

1. Hono/TypeScript orchestrator exposes a managed-agents REST API.
2. Docker runtime spawns one Hermes container per active session.
3. Runtime image boots Hermes with API server enabled:
   - `HERMES_HOME=/workspace`
   - `API_SERVER_ENABLED=true`
   - `API_SERVER_HOST=0.0.0.0`
   - `API_SERVER_PORT=<runtime port>`
   - `API_SERVER_KEY=<container token>`
4. Orchestrator sends turns to Hermes with `X-Hermes-Session-Id: <session_id>`.
5. Hermes events are projected from `state.db` and/or `/v1/runs/{run_id}/events` into the public event model.
6. Cancellation, approvals, subagents, and compaction get Hermes-native bridges instead of OpenClaw compatibility shims.

See [docs/compatibility-plan.md](./docs/compatibility-plan.md) for the first implementation plan.
