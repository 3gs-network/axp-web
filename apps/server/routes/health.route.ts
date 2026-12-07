import { Hono, type Context } from "hono";
import { apiSuccess } from "@repo/shared/http";

export const healthRouter = new Hono();

const healthHandler = (c: Context) => {
  // GIT_SHA is set on the AXP server (deploy/server/compose.yml), so a deploy
  // can wait until this commit is the one answering. Null elsewhere.
  return c.json(apiSuccess({ service: "server", runtime: "hono", commit: process.env.GIT_SHA || null }));
};

healthRouter.get("/", healthHandler);
healthRouter.get("", healthHandler);
healthRouter.get("/*", healthHandler);
