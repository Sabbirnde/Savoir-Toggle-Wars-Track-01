FROM node:22-bookworm-slim AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund --fetch-retries=1 --fetch-timeout=90000 \
    && chown node:node /app

FROM dependencies AS development
COPY --chown=node:node . .
USER node
ENV NODE_ENV=development HOSTNAME=0.0.0.0 PORT=3000 API_ORIGIN=http://api:8000
EXPOSE 3000
CMD ["sh", "-c", "exec node node_modules/next/dist/bin/next dev --hostname 0.0.0.0"]

FROM development AS build
ARG API_ORIGIN=http://api:8000
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ENV API_ORIGIN=${API_ORIGIN}
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}
ENV NODE_ENV=production
RUN npm run build

FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
