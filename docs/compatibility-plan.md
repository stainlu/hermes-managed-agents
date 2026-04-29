# Hermes Compatibility Plan

This is the initial implementation plan for making a managed-agents service around Hermes Agent.

## MVP

- Create a Hermes runtime image or wrapper entrypoint.
- Start Hermes gateway with API server enabled.
- Spawn one container per active managed session.
- Use `Authorization: Bearer <container_token>` and `X-Hermes-Session-Id: <session_id>` for turn execution.
- Implement a `HermesEventReader` for `HERMES_HOME/state.db`.
- Expose basic session lifecycle and event reads.
- Mark unsupported control features explicitly.

## Runtime Config

Container env should include:

```bash
HERMES_HOME=/workspace
API_SERVER_ENABLED=true
API_SERVER_HOST=0.0.0.0
API_SERVER_PORT=18789
API_SERVER_KEY=<generated-token>
API_SERVER_MODEL_NAME=hermes-agent
```

The orchestrator should mount a per-session host directory to `/workspace` so Hermes state survives container eviction.

## Event Sources

Hermes offers two useful sources:

- `state.db`: durable session/message records.
- `/v1/runs/{run_id}/events`: live structured lifecycle stream with message deltas and tool progress.

The managed API should normalize these into public events such as:

- `user.message`
- `agent.message`
- `agent.tool_use`
- `agent.tool_result`
- `agent.thinking`
- `agent.tool_confirmation_request`
- `session.runtime_notice`

## Required Bridges

- **Readiness**: use `/health`, `/v1/health`, or add a small `/readyz` shim.
- **Cancellation**: add an API-server cancel endpoint or wrapper-owned active-agent registry.
- **Approvals**: bridge Hermes approval queues to managed `user.tool_confirmation` events.
- **Subagents**: decide whether Hermes native `delegate_task` is accepted as opaque, or replaced with first-class managed subagent session creation.
- **Tool config**: map managed agent tools to Hermes `platform_toolsets.api_server` entries.
- **Packages/networking**: port environment package install and limited networking behavior deliberately.

## Non-Goals For The First Commit

- Full OpenClaw parity.
- SDK publishing.
- Production deployment scripts.
- Runtime image publishing.
