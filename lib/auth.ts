import crypto from "crypto";
import { RoleId, ALL_ROLES } from "./config";

const DEV_PASSWORDS: Record<RoleId, string> = {
  A: "11111",
  B: "22222",
  C: "33333",
  D: "44444",
  "eat-leader": "55555",
  "lab-leader": "66666",
};

const ENV_KEY: Record<RoleId, string> = {
  A: "PASSWORD_A",
  B: "PASSWORD_B",
  C: "PASSWORD_C",
  D: "PASSWORD_D",
  "eat-leader": "PASSWORD_EAT_LEADER",
  "lab-leader": "PASSWORD_LAB_LEADER",
};

export function passwordFor(role: RoleId): string {
  return process.env[ENV_KEY[role]] || DEV_PASSWORDS[role];
}

const SECRET = process.env.SESSION_SECRET || "dev-secret-change-in-production";
const TTL = 12 * 60 * 60 * 1000; // 12 h

function sign(data: string) {
  return crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
}

export function issueToken(role: RoleId): string {
  const exp = Date.now() + TTL;
  const payload = `${role}.${exp}`;
  return `${payload}.${sign(payload)}`;
}

export interface VerifiedToken { role: RoleId }

export function verifyToken(token: string | null | undefined): VerifiedToken | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [role, expStr, sig] = parts;
  const payload = `${role}.${expStr}`;
  const expected = sign(payload);
  if (sig.length !== expected.length) return null;
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  } catch { return null; }
  if (Date.now() > Number(expStr)) return null;
  if (!(role in ALL_ROLES)) return null;
  return { role: role as RoleId };
}

export function checkPassword(role: RoleId, input: string): boolean {
  const expected = passwordFor(role);
  const a = Buffer.from(String(input).padEnd(10));
  const b = Buffer.from(expected.padEnd(10));
  return a.length === b.length && crypto.timingSafeEqual(
    Buffer.from(String(input)),
    Buffer.from(expected),
  );
}
