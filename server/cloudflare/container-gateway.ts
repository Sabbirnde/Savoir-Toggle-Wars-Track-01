import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
interface GatewayBindings {
  PLATFORM_GATEWAY_TOKEN?: unknown;
  DEPLOYMENT_PROBE_TOKEN?: unknown;
  SECURITY_STATE: {
    getByName(key: string): {
      consume(limit: number, seconds: number): Promise<number[]>;
      setValue(value: string, seconds: number): Promise<string>;
      takeValue(): Promise<string | null>;
    };
  };
  PLATFORM_JOBS: {
    send(
      body: { name: string; data: unknown },
      options: { delaySeconds: number },
    ): Promise<unknown>;
  };
}

export const gatewayCommand = z.discriminatedUnion("operation", [
  z
    .object({
      operation: z.literal("consume"),
      key: z.string().regex(/^savoir:limit:[a-f0-9]{64}$/),
      seconds: z.number().int().min(1).max(86400),
    })
    .strict(),
  z
    .object({
      operation: z.literal("set"),
      key: z.string().regex(/^oauth:google:[a-f0-9]{64}$/),
      seconds: z.number().int().min(1).max(900),
      value: z.string().max(4096),
    })
    .strict(),
  z
    .object({ operation: z.literal("take"), key: z.string().regex(/^oauth:google:[a-f0-9]{64}$/) })
    .strict(),
  z
    .object({
      operation: z.literal("enqueue"),
      name: z.enum(["monitoring-tick", "technical-audit"]),
      data: z.unknown(),
      delaySeconds: z.number().int().min(0).max(43200),
    })
    .strict(),
  z.object({ operation: z.literal("ping") }).strict(),
  z
    .object({
      operation: z.literal("probe"),
      target: z.enum(["api-live", "api-ready", "frontend"]),
    })
    .strict(),
]);

export function authorizedGateway(request: Request, token: unknown) {
  if (typeof token !== "string" || token.length < 32) return false;
  const actual = Buffer.from(request.headers.get("Authorization") ?? "");
  const expected = Buffer.from(`Bearer ${token}`);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function handleGateway(
  request: Request,
  bindings: GatewayBindings,
  probe: (target: "api-live" | "api-ready" | "frontend") => Promise<Response>,
) {
  const runtimeAuthorized = authorizedGateway(request, bindings.PLATFORM_GATEWAY_TOKEN);
  if (!runtimeAuthorized && !authorizedGateway(request, bindings.DEPLOYMENT_PROBE_TOKEN))
    return Response.json({ code: "NOT_FOUND" }, { status: 404 });
  if (request.method !== "POST" || Number(request.headers.get("content-length") ?? 0) > 65536)
    return Response.json({ code: "INVALID_PLATFORM_REQUEST" }, { status: 400 });
  const text = await request.text();
  if (text.length > 65536)
    return Response.json({ code: "INVALID_PLATFORM_REQUEST" }, { status: 400 });
  let input: unknown;
  try {
    input = JSON.parse(text);
  } catch {
    return Response.json({ code: "INVALID_PLATFORM_REQUEST" }, { status: 400 });
  }
  const parsed = gatewayCommand.safeParse(input);
  if (!parsed.success) return Response.json({ code: "INVALID_PLATFORM_REQUEST" }, { status: 400 });
  const command = parsed.data;
  if (!runtimeAuthorized && command.operation !== "probe")
    return Response.json({ code: "NOT_FOUND" }, { status: 404 });
  const state = (key: string) =>
    bindings.SECURITY_STATE.getByName(createHash("sha256").update(key).digest("hex"));
  switch (command.operation) {
    case "consume":
      return Response.json(await state(command.key).consume(1, command.seconds));
    case "set":
      return Response.json(await state(command.key).setValue(command.value, command.seconds));
    case "take":
      return Response.json(await state(command.key).takeValue());
    case "enqueue":
      await bindings.PLATFORM_JOBS.send(
        { name: command.name, data: command.data },
        { delaySeconds: command.delaySeconds },
      );
      return Response.json({ ok: true });
    case "ping":
      await bindings.SECURITY_STATE.getByName("readiness").consume(1000000, 60);
      return Response.json({ ok: true });
    case "probe":
      return probe(command.target);
  }
}
