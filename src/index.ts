import { serve } from "@hono/node-server";
import { Hono } from "hono";
import pino from "pino";

const log = pino({
  level: process.env.LOG_LEVEL ?? "info",
  transport: process.env.NODE_ENV === "production"
    ? undefined
    : { target: "pino-pretty", options: { colorize: true } },
});

const app = new Hono();

app.get("/healthz", (c) => c.json({ status: "ok", runtime: "hermes-managed-agents" }));
app.get("/", (c) => c.json({
  name: "hermes-managed-agents",
  status: "scaffold",
  docs: "https://github.com/stainlu/hermes-managed-agents",
}));

const port = Number.parseInt(process.env.PORT ?? "8080", 10);

serve({ fetch: app.fetch, port }, (info) => {
  log.info({ port: info.port }, "hermes-managed-agents listening");
});
