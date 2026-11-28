import { describe, expect, it, vi } from "vitest";
import { createPlatformClient } from "../src/containers/platform-client.js";
import {
  authorizedGateway,
  gatewayCommand,
  handleGateway,
} from "../cloudflare/container-gateway.js";
import { signClientAddress, trustedClientAddress } from "../cloudflare/client-address.js";

const token = "test-token-".repeat(8);
describe("container platform boundary", () => {
  it("restricts the deployment token to health probes", async () => {
    const probeToken = "probe-token-".repeat(8);
    const send = vi.fn();
    const bindings = {
      PLATFORM_GATEWAY_TOKEN: token,
      DEPLOYMENT_PROBE_TOKEN: probeToken,
      SECURITY_STATE: {
        getByName: () => ({
          consume: async () => [1, 60],
          setValue: async () => "OK",
          takeValue: async () => null,
        }),
      },
      PLATFORM_JOBS: { send },
    };
    const request = (body: unknown) =>
      new Request("https://api/__platform", {
        method: "POST",
        headers: { Authorization: `Bearer ${probeToken}` },
        body: JSON.stringify(body),
      });
    const probe = vi.fn(async () => Response.json({ ok: true }));
    expect(
      (await handleGateway(request({ operation: "probe", target: "api-ready" }), bindings, probe))
        .status,
    ).toBe(200);
    expect(
      (
        await handleGateway(
          request({ operation: "enqueue", name: "technical-audit", data: {}, delaySeconds: 0 }),
          bindings,
          probe,
        )
      ).status,
    ).toBe(404);
    expect(send).not.toHaveBeenCalled();
  });
  it("requires private authorization and constrains state commands", () => {
    expect(authorizedGateway(new Request("https://api"), token)).toBe(false);
    expect(
      authorizedGateway(
        new Request("https://api", { headers: { Authorization: `Bearer ${token}` } }),
        token,
      ),
    ).toBe(true);
    expect(gatewayCommand.safeParse({ operation: "take", key: "arbitrary-key" }).success).toBe(
      false,
    );
    expect(
      gatewayCommand.safeParse({
        operation: "enqueue",
        name: "arbitrary-job",
        data: {},
        delaySeconds: 0,
      }).success,
    ).toBe(false);
  });
  it("never follows credential-bearing redirects", async () => {
    const transport = vi
      .fn()
      .mockResolvedValue(
        new Response(null, { status: 302, headers: { Location: "https://other" } }),
      );
    const client = createPlatformClient("https://api/__platform", token, transport);
    await expect(client.ping()).rejects.toThrow("unavailable");
    expect(transport).toHaveBeenCalledOnce();
    expect(transport.mock.calls[0]?.[1].redirect).toBe("manual");
  });
  it("preserves signed client addresses and rejects spoofed forwarding headers", () => {
    const original = new Request("https://frontend", {
      headers: { "cf-connecting-ip": "203.0.113.2", "x-forwarded-for": "192.0.2.1" },
    });
    const signed = signClientAddress(original, token);
    signed.headers.set("cf-connecting-ip", "198.51.100.1");
    const verified = trustedClientAddress(signed, token);
    expect(verified.headers.get("x-forwarded-for")).toBe("203.0.113.2");
    expect(verified.headers.has("x-savoir-client-signature")).toBe(false);
    signed.headers.set("x-savoir-client-ip", "192.0.2.9");
    expect(trustedClientAddress(signed, token).headers.get("x-forwarded-for")).toBe("198.51.100.1");
  });
});
