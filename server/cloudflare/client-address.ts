import { createHmac, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";

const fields = ["x-savoir-client-ip", "x-savoir-client-time", "x-savoir-client-signature"] as const;
function signature(token: string, ip: string, time: string) {
  return createHmac("sha256", token).update(`savoir-client-address\n${ip}\n${time}`).digest("hex");
}
export function signClientAddress(request: Request, token: string) {
  const forwarded = new Request(request);
  for (const field of fields) forwarded.headers.delete(field);
  const ip = request.headers.get("cf-connecting-ip") ?? "";
  if (isIP(ip)) {
    const time = String(Date.now());
    forwarded.headers.set(fields[0], ip);
    forwarded.headers.set(fields[1], time);
    forwarded.headers.set(fields[2], signature(token, ip, time));
  }
  return forwarded;
}
export function trustedClientAddress(request: Request, token: string) {
  const forwarded = new Request(request);
  let ip = request.headers.get("cf-connecting-ip") ?? "";
  const signedIp = request.headers.get(fields[0]) ?? "";
  const time = request.headers.get(fields[1]) ?? "";
  const actual = Buffer.from(request.headers.get(fields[2]) ?? "");
  if (isIP(signedIp) && /^\d{13}$/.test(time) && Math.abs(Date.now() - Number(time)) < 60000) {
    const expected = Buffer.from(signature(token, signedIp, time));
    if (actual.length === expected.length && timingSafeEqual(actual, expected)) ip = signedIp;
  }
  for (const field of [...fields, "forwarded", "x-forwarded-for", "x-real-ip"])
    forwarded.headers.delete(field);
  if (isIP(ip)) forwarded.headers.set("x-forwarded-for", ip);
  forwarded.headers.set("x-forwarded-proto", "https");
  return forwarded;
}
