import { DurableObject, WorkerEntrypoint } from "cloudflare:workers";
import nativeWorker from "./worker.js";
import type { Bindings } from "./runtime.js";
import { handleGateway } from "./container-gateway.js";
import { signClientAddress, trustedClientAddress } from "./client-address.js";
import type { Job } from "./runtime.js";
export { SecurityState } from "./state.js";

interface ContainerBindings extends Bindings {
  API_CONTAINER: DurableObjectNamespace<ApiContainer>;
  FRONTEND_CONTAINER: DurableObjectNamespace<FrontendContainer>;
  PLATFORM_GATEWAY_TOKEN: string;
  API_RUNTIME: string;
  CONTAINER_RELEASE: string;
  ACTIVE_CONTAINER_RELEASE?: string;
  PREVIOUS_CONTAINER_RELEASE?: string;
}
const idleTimeout = 5 * 60 * 1000;

abstract class ApplicationContainer extends DurableObject<ContainerBindings> {
  private starting?: Promise<void>;
  private monitoring?: Promise<void>;
  protected abstract port: number;
  protected abstract health: string;
  protected abstract namespace: "API_CONTAINER" | "FRONTEND_CONTAINER";
  protected abstract settings(): { env: Record<string, string>; entrypoint?: string[] };

  constructor(ctx: DurableObjectState, env: ContainerBindings) {
    super(ctx, env);
    if (ctx.container?.running)
      void ctx.blockConcurrencyWhile(() => ctx.container!.setInactivityTimeout(idleTimeout));
  }
  private observeExit() {
    if (this.monitoring) return;
    this.monitoring = this.ctx
      .container!.monitor()
      .then(() => console.log("Application container stopped"))
      .catch(() => console.error("Application container exited unexpectedly"))
      .finally(() => {
        this.monitoring = undefined;
      });
    this.ctx.waitUntil(this.monitoring);
  }
  private async ready() {
    const container = this.ctx.container!;
    const previous = this.env.PREVIOUS_CONTAINER_RELEASE;
    const usePrevious =
      previous && this.ctx.id.equals(this.env[this.namespace].idFromName(`production-${previous}`));
    if (!container.running)
      container.start({
        image: usePrevious ? container.images.previous : container.images.base,
        instance: "lite",
        enableInternet: true,
        ...this.settings(),
      });
    this.observeExit();
    await container.setInactivityTimeout(idleTimeout);
    for (let attempt = 0; attempt < 150; attempt++) {
      try {
        const response = await container
          .getTcpPort(this.port)
          .fetch(`http://container${this.health}`, { signal: AbortSignal.timeout(1000) });
        await response.body?.cancel();
        if (response.ok) return;
      } catch {
        /* Only readiness probes are retried; application writes are never replayed. */
      }
      await scheduler.wait(200);
    }
    throw new Error("Application container did not become ready");
  }
  async fetch(request: Request) {
    this.starting ??= this.ready().finally(() => {
      this.starting = undefined;
    });
    await this.starting;
    const url = new URL(request.url);
    url.protocol = "http:";
    url.host = "container";
    const forwarded = new Request(url, request);
    forwarded.headers.delete("host");
    return this.ctx.container!.getTcpPort(this.port).fetch(forwarded);
  }
}

export class ApiContainer extends ApplicationContainer {
  protected namespace = "API_CONTAINER" as const;
  protected port = 8000;
  protected health = "/v1/health/live";
  protected settings() {
    const env = Object.fromEntries(
      Object.entries(this.env).filter(
        (entry): entry is [string, string] => typeof entry[1] === "string",
      ),
    );
    for (const key of ["DATABASE_URL", "REDIS_URL", "DASHBOARD_CACHE_REDIS_URL"]) delete env[key];
    return {
      entrypoint: ["node", "dist/containers/index.js"],
      env: {
        ...env,
        NODE_ENV: "production",
        HOST: "0.0.0.0",
        PORT: "8000",
        PLATFORM_GATEWAY_URL: "https://savoir-api.sabbirhossainnde.workers.dev/__platform",
      },
    };
  }
}
export class FrontendContainer extends ApplicationContainer {
  protected namespace = "FRONTEND_CONTAINER" as const;
  protected port = 3000;
  protected health = "/login";
  protected settings() {
    return {
      env: {
        NODE_ENV: "production",
        HOSTNAME: "0.0.0.0",
        PORT: "3000",
        API_ORIGIN: "https://savoir-api.sabbirhossainnde.workers.dev",
        NEXT_PUBLIC_SITE_URL: "https://savoir-client.sabbirhossainnde.workers.dev",
      },
    };
  }
}
const release = (env: ContainerBindings, candidate: boolean) =>
  candidate ? env.CONTAINER_RELEASE : (env.ACTIVE_CONTAINER_RELEASE ?? env.CONTAINER_RELEASE);
const api = (env: ContainerBindings, candidate = false) =>
  env.API_CONTAINER.getByName(`production-${release(env, candidate)}`);
const frontend = (env: ContainerBindings, candidate = false) =>
  env.FRONTEND_CONTAINER.getByName(`production-${release(env, candidate)}`);

export class FrontendEntrypoint extends WorkerEntrypoint<ContainerBindings> {
  async fetch(request: Request) {
    const path = new URL(request.url).pathname;
    if (path === "/v1" || path.startsWith("/v1/"))
      return api(this.env).fetch(trustedClientAddress(request, this.env.PLATFORM_GATEWAY_TOKEN));
    return frontend(this.env).fetch(signClientAddress(request, this.env.PLATFORM_GATEWAY_TOKEN));
  }
}

export default {
  ...nativeWorker,
  async fetch(request: Request, env: ContainerBindings, ctx: ExecutionContext) {
    if (new URL(request.url).pathname === "/__platform") {
      return handleGateway(request, env, (target) =>
        target === "frontend"
          ? frontend(env, true).fetch(new Request("https://container/login"))
          : api(env, true).fetch(
              new Request(
                `https://container/v1/health/${target === "api-ready" ? "ready" : "live"}`,
              ),
            ),
      );
    }
    if (env.API_RUNTIME === "native") return nativeWorker.fetch(request, env, ctx);
    return api(env).fetch(trustedClientAddress(request, env.PLATFORM_GATEWAY_TOKEN));
  },
} satisfies ExportedHandler<ContainerBindings, Job>;
