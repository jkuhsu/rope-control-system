"use client";
import { useEffect, useRef, useState } from "react";
import { RoleId } from "./config";
import { StateMap } from "./store";

const POLL_MS = 500;
const LATENCY_WARN_MS = 1500;
const STALE_AFTER_MS = 2500;

// Spread 6 clients evenly across the 500ms window.
const ROLE_OFFSET: Record<RoleId, number> = {
  A: 0, B: 1, C: 2, D: 3, "eat-leader": 4, "lab-leader": 5,
};

export interface PollResult {
  states: StateMap | null;
  latency: number | null;
  highLatency: boolean;
  stale: boolean;
  error: string | null;
}

export function usePolling(token: string | null, role: RoleId): PollResult {
  const [states, setStates] = useState<StateMap | null>(null);
  const [latency, setLatency] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stale, setStale] = useState(false);
  const lastOkRef = useRef<number>(0);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    let loopTimer: ReturnType<typeof setTimeout>;

    async function poll() {
      const t0 = performance.now();
      try {
        const ctrl = new AbortController();
        const timeout = setTimeout(() => ctrl.abort(), 4000);
        const res = await fetch("/api/state", {
          headers: { authorization: `Bearer ${token}` },
          signal: ctrl.signal,
          cache: "no-store",
        });
        clearTimeout(timeout);
        if (!alive) return;
        if (!res.ok) throw new Error(res.status === 401 ? "登入逾時，請重新登入" : "連線異常");
        const data = await res.json();
        setStates(data.states);
        setLatency(Math.round(performance.now() - t0));
        setError(null);
        lastOkRef.current = Date.now();
        setStale(false);
      } catch (e: any) {
        if (!alive) return;
        setError(e?.name === "AbortError" ? "連線逾時" : e?.message || "連線異常");
        if (Date.now() - lastOkRef.current > STALE_AFTER_MS) setStale(true);
      }
    }

    const offset = (ROLE_OFFSET[role] / 6) * POLL_MS;
    const init = setTimeout(function loop() {
      poll();
      loopTimer = setTimeout(loop, POLL_MS);
    }, offset);

    return () => { alive = false; clearTimeout(init); clearTimeout(loopTimer); };
  }, [token, role]);

  return {
    states,
    latency,
    highLatency: latency !== null && latency > LATENCY_WARN_MS,
    stale,
    error,
  };
}
