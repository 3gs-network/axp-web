# syntax=docker/dockerfile:1
#
# The website API (apps/server) as a small container, for the AXP server.
# The frontend is not in here: it stays on Vercel and calls this API through
# VITE_API_BASE_URL. See README "API on the AXP server".
#
# The build stage installs the server's dependencies and bundles everything
# into one file. The runtime stage is plain Node plus that file: no
# node_modules, no source, no pnpm.

FROM node:24-alpine AS build
WORKDIR /src
RUN npm install -g pnpm@10 --no-fund --no-audit --loglevel=error

# Manifests first, so the install layer is cached until dependencies change.
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/server/package.json apps/server/
COPY packages/shared/package.json packages/shared/
RUN pnpm install --frozen-lockfile --filter server... --ignore-scripts

COPY tsconfig.app.json ./
COPY packages/shared packages/shared
COPY apps/server apps/server
RUN pnpm --filter server run build:node

FROM node:24-alpine AS runtime
ENV NODE_ENV=production \
    PORT=8080
WORKDIR /app
COPY --from=build --chown=node:node /src/apps/server/build/node/ ./
USER node
EXPOSE 8080
# A hard ceiling on the heap; the container's memory limit sits above it.
CMD ["node", "--max-old-space-size=128", "index.js"]
