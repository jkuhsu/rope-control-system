"use client";
import { RoleId, RopeId, RopeState } from "./config";

export interface Session {
  role: RoleId;
  token: string;
  label: string;
}

const KEY = "rcs.session";

export function saveSession(s: Session) {
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch { return null; }
}

export function clearSession() {
  localStorage.removeItem(KEY);
}

export async function login(role: RoleId, password: string): Promise<{ token: string }> {
  const res = await fetch("/api/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ role, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "登入失敗");
  return data;
}

export async function sendCommand(token: string, rope: RopeId, state: RopeState) {
  const res = await fetch("/api/state", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify({ rope, state }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "送出失敗");
  }
}
