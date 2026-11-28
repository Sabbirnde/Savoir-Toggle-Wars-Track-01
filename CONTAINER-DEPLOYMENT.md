# Cloudflare container deployment

The public frontend is `https://savoir-client.sabbirhossainnde.workers.dev` and the API is `https://savoir-api.sabbirhossainnde.workers.dev`.

Both applications run as Linux Docker containers managed by Durable Objects in the API Worker. The client Worker forwards requests through a service binding to `FrontendEntrypoint`. PostgreSQL and object storage remain on Neon. Cloudflare Queues and the existing minute cron process background jobs; Durable Objects hold rate limits and OAuth state. Containers do not require a Redis server or the developer's computer after deployment.

The frontend entrypoint routes `/v1` requests directly to the API container. This preserves same-origin cookies and avoids forwarding Cloudflare request headers back through its public edge. Next.js rewrites remain available for local Docker usage.

## Deploy

From `server`, with Docker running and Wrangler authenticated:

```powershell
npm.cmd run build
npm.cmd run typecheck:cloudflare
npm.cmd test
node scripts/container-migrations.mjs
node scripts/container-migrations.mjs --apply
node scripts/container-secrets.mjs --preserve-gateway
npx.cmd wrangler secret bulk .wrangler/container-upload-secrets.json --config wrangler.containers.jsonc
npx.cmd wrangler deploy --config wrangler.containers.jsonc
node scripts/container-smoke.mjs
```

The migration helper reads `DATABASE_URL` only from the ignored `server/.env.docker.admin`. It checks that the owner connection targets the same hosted database as `DATABASE_APP_URL`, lists pending journal migrations, and changes the schema only with `--apply`. The runtime account cannot apply these migrations. Administrator credentials never enter the Worker secrets or Docker contexts. Do not run the development pricing seed against production.

The secrets helper reads the ignored `.env.docker`, validates production configuration, and excludes administrator database and Redis credentials. `--preserve-gateway` keeps the existing live gateway secret unchanged; the upload file includes a separate deployment token restricted to health probes. Never commit generated `.wrangler/*secrets.json` files. For a first installation without an existing gateway secret, omit `--preserve-gateway`. Docker build contexts exclude environment files and startup `init` hooks.

Keep `API_RUNTIME` set to `container`. `CONTAINER_RELEASE` identifies the candidate release and private health probes; `ACTIVE_CONTAINER_RELEASE` identifies public traffic. `PREVIOUS_CONTAINER_RELEASE` and each container's digest-pinned `images.previous` retain the previous release, including cold starts during staging. After all candidate probes pass, set `ACTIVE_CONTAINER_RELEASE` equal to `CONTAINER_RELEASE` and deploy the API again. Then deploy the frontend from `client`:

```powershell
npx.cmd wrangler deploy --config wrangler.container.jsonc
```

Run `node scripts/container-smoke.mjs --public` from `server` after switching traffic. Check `/login` and `/v1/health/ready` on the public frontend, and verify sign-in before considering the rollout complete. `/__platform` is private and rejects missing or invalid authorization.

## Updates and rollback

Increment `CONTAINER_RELEASE` in `server/wrangler.containers.jsonc` whenever either image or its runtime configuration changes. Before each rollout, set `PREVIOUS_CONTAINER_RELEASE` and the previous-image digests to the currently working release. This gives the new images fresh container instances and preserves rollback. Deploy the API Worker before the client Worker. The frontend API origin is baked into the standalone Next.js image during its build.

Containers sleep after five minutes without activity and start on demand. Cold requests wait for readiness. Persistent application data is external to the container filesystem. The initial instance size is `lite`; adjust `instance` in the container Worker if workload measurements require more memory. Containers are billed separately from the Workers subscription.

To roll back application traffic, set `ACTIVE_CONTAINER_RELEASE` to `PREVIOUS_CONTAINER_RELEASE` and redeploy the API Worker. Do not automatically roll back database migrations or financial records. To restore the native API, set `API_RUNTIME` to `native` and redeploy the API container configuration. Preserve the container migration history and existing SecurityState binding.

Email, publishing, Google OAuth, and external model providers run only when their existing feature flags and valid credentials are configured. Deployment does not enable unconfigured integrations.

## Previous verified rollout: 2026-11-18

Both Docker containers passed their live health probes. The public frontend passed login-page, API readiness, CSRF-cookie, and invalid-password (`401`) checks after the direct `/v1` routing correction. Native bcrypt was verified inside the Linux API image. The backend suite passed 450 tests; 44 affected tests passed again after the Workers redirect-mode fixes. Live diagnostics recorded seven successful cron events and fourteen successful queue events with no exceptions or logged job failures.

Email and publishing remain disabled in the supplied runtime settings. Google OAuth credentials were absent from the supplied runtime file, so Google sign-in still requires configuration. A successful existing-account login was not tested because its password was not available.

The local Compose background workers were paused to avoid duplicate job execution. Database/storage volumes were preserved.

## Verified rollout: 2026-11-25

The new checkout passed 518 backend tests and 48 frontend tests, backend/Workers/test type checks, and production Docker builds. All eight pending hosted migrations (`0056` through `0063`) applied successfully; the journal reports none pending. Administrator credentials remained local. Runtime and operator database roles were confirmed restricted and isolated. The container API supports the separate operator connection and labels metering observations as Cloudflare activity.

Release `docker-20261125-v1` is active. API Worker version: `2ec9cd29-fa66-430b-85e3-f125344a1a9b`. The previous images remain pinned for rollback, and the existing gateway secret was preserved.

The public `/pricing`, `/operator/login`, `/updates`, metering catalog, API readiness, and CSRF checks passed. A disposable native-bcrypt account passed successful login, identity/project access, refresh, logout, and post-logout rejection. Operator endpoints rejected anonymous and regular-user access. The disposable account was removed. Live diagnostics recorded six successful cron events and twelve successful queue events with no exceptions or logged job failures.

Email and publishing retain their disabled configuration. Google OAuth and Stripe require valid integration credentials before their external flows can be used. No development pricing catalog was seeded and no live payment was created.

## Verified rollout: 2026-11-26

Release `docker-20261126-v1` is active, using the latest landing/pricing changes from commit `069e8d7` and the existing backend image. See Cloudflare deployment history for this rollout?s Worker version. The preceding `docker-20261125-v2` images remain pinned for rollback. The frontend receives its public API origin at runtime and its public site URL at build time so server rendering, canonical URLs, robots.txt, and sitemap.xml use the hosted origins.

All 48 frontend tests passed, lint reported no errors, Workers type checking passed, and the production images built successfully. Live health, public homepage/pricing, CSRF, invalid-password, canonical-link, robots.txt, and sitemap checks passed. A real-browser check verified pricing segment tabs, the annual toggle, and hydration without page errors. The public catalog returned zero published plans; deployment did not publish or seed prices. No new schema migrations or runtime secret uploads were needed.

Local background workers that restarted with Docker were paused to prevent duplicate production jobs. The optional live-tail connection returned a Cloudflare WebSocket HTTP 500, so this rollout does not claim observed cron/queue execution counts.
