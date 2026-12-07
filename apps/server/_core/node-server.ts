import { serve } from "@hono/node-server";
import app from "./create-app";
import { env } from "./env";

// Long-running Node entry, for the API container on the AXP server (see
// Dockerfile and deploy/server/). Built by `pnpm --filter server run
// build:node` into a single self-contained file: every dependency is bundled,
// so the image carries no node_modules.
const server = serve({ fetch: app.fetch, hostname: "0.0.0.0", port: env.PORT }, () => {
  console.log(`[api] listening on :${env.PORT}`);
});

// `docker stop` sends SIGTERM: finish in-flight requests, then exit.
for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 10_000).unref();
  });
}
