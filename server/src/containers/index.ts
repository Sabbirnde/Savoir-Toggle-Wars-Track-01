import { HeadBucketCommand, S3Client } from "@aws-sdk/client-s3";
import { createApplication, type ApplicationInfrastructure } from "../application.js";
import { parseEnvironment } from "../config/env.js";
import { createLogger } from "../config/logger.js";
import { createDatabase } from "../db/index.js";
import { registerShutdown } from "../utils/shutdown.js";
import { createPlatformClient } from "./platform-client.js";

async function main() {
  const env = parseEnvironment({
    ...process.env,
    REDIS_URL: "redis://unused.invalid:6379",
    NODE_ENV: "production",
  });
  if (!env.AUTH_ENABLED) throw new Error("The public container requires authentication");
  const logger = createLogger(env.LOG_LEVEL);
  const platform = createPlatformClient(
    process.env.PLATFORM_GATEWAY_URL ?? "",
    process.env.PLATFORM_GATEWAY_TOKEN ?? "",
  );
  const database = createDatabase(env.DATABASE_APP_URL!, {
    max: 10,
    connectionTimeoutMillis: 15000,
  });
  const operatorPool = env.DATABASE_OPERATOR_URL
    ? createDatabase(env.DATABASE_OPERATOR_URL, { max: 3, connectionTimeoutMillis: 15000 }).pool
    : undefined;
  operatorPool?.on("error", () => logger.error("operator database connection error"));
  database.pool.on("error", () => logger.error("container database connection error"));
  const storage = new S3Client({
    endpoint: env.S3_ENDPOINT,
    region: env.S3_REGION,
    forcePathStyle: true,
    credentials: { accessKeyId: env.S3_ACCESS_KEY_ID, secretAccessKey: env.S3_SECRET_ACCESS_KEY },
    maxAttempts: 1,
    requestChecksumCalculation: "WHEN_REQUIRED",
  });
  const infrastructure: ApplicationInfrastructure = {
    ...database,
    meterRuntime: "cloudflare",
    operatorPool,
    storage,
    publicStorage: storage,
    redis: platform.redis,
    async readiness() {
      const results = await Promise.allSettled([
        database.pool.query("SELECT 1"),
        platform.ping(),
        storage.send(new HeadBucketCommand({ Bucket: env.S3_BUCKET }), {
          abortSignal: AbortSignal.timeout(5000),
        }),
      ]);
      return {
        ready: results.every((result) => result.status === "fulfilled"),
        checks: {
          database: results[0].status === "fulfilled" ? "up" : "down",
          redis: results[1].status === "fulfilled" ? "up" : "down",
          storage: results[2].status === "fulfilled" ? "up" : "down",
        },
      };
    },
    async close() {
      storage.destroy();
      await database.pool.end();
      await operatorPool?.end();
    },
  };
  let draining = false;
  try {
    const runtime = await createApplication(
      env,
      infrastructure,
      logger,
      env.MONITORING_ENABLED ? platform.queue : undefined,
      () => draining,
      platform.queue,
    );
    // The Worker replaces X-Forwarded-For with an authenticated client address.
    runtime.app.set("trust proxy", 1);
    const server = runtime.app.listen(env.PORT, "0.0.0.0");
    server.once("listening", () => logger.info({ port: env.PORT }, "container API started"));
    server.once("error", () => {
      logger.error("container HTTP startup failed");
      void infrastructure.close().finally(() => {
        process.exitCode = 1;
      });
    });
    registerShutdown(server, infrastructure.close, logger, env.SHUTDOWN_TIMEOUT_MS, () => {
      draining = true;
    });
  } catch (error) {
    await infrastructure.close();
    throw error;
  }
}
main().catch(() => {
  console.error("Container API startup failed; check the configured runtime services.");
  process.exitCode = 1;
});
