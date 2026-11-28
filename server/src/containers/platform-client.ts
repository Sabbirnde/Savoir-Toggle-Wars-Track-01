import type { JobQueue } from "../jobs/job-queue.js";

/** Private, authenticated access to Cloudflare-managed state from the Node container. */
export function createPlatformClient(
  endpoint: string,
  token: string,
  transport: typeof fetch = fetch,
) {
  if (new URL(endpoint).protocol !== "https:" || token.length < 32)
    throw new Error("A secure platform gateway configuration is required");
  async function call<T>(body: Record<string, unknown>): Promise<T> {
    const response = await transport(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error("Platform state service is unavailable");
    return (await response.json()) as T;
  }
  const redis = {
    eval: (_script: string, _count: number, key: string, seconds: number) =>
      call<[number, number]>({ operation: "consume", key, seconds }),
    setex: (key: string, seconds: number, value: string) =>
      call<string>({ operation: "set", key, seconds, value }),
    getdel: (key: string) => call<string | null>({ operation: "take", key }),
  };
  const queue: JobQueue = {
    async add(name, data, options) {
      await call({
        operation: "enqueue",
        name,
        data,
        delaySeconds: Math.min(43200, Math.max(0, Math.ceil((options?.delay ?? 0) / 1000))),
      });
    },
  };
  return { redis, queue, ping: () => call({ operation: "ping" }) };
}
