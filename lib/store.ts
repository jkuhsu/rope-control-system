// Server-only. Local dev = in-memory singleton; production = Upstash Redis.
import { ALL_ROPES, DEFAULT_STATE, RopeId, RopeState } from "./config";

export interface RopeEntry {
  state: RopeState;
  updatedAt: number;
  by: string;
}

export type StateMap = Record<number, RopeEntry>;

interface Store {
  getAll(): Promise<StateMap>;
  set(rope: RopeId, state: RopeState, by: string): Promise<void>;
}

function emptyMap(): StateMap {
  const now = Date.now();
  const m: StateMap = {};
  for (const r of ALL_ROPES) m[r] = { state: DEFAULT_STATE, updatedAt: now, by: "system" };
  return m;
}

class MemoryStore implements Store {
  private data: StateMap = emptyMap();
  async getAll() { return this.data; }
  async set(rope: RopeId, state: RopeState, by: string) {
    this.data[rope] = { state, updatedAt: Date.now(), by };
  }
}

class RedisStore implements Store {
  private redis: any;
  private key = "rcs:ropes";
  constructor(redis: any) { this.redis = redis; }
  async getAll(): Promise<StateMap> {
    const raw = (await this.redis.hgetall(this.key)) as Record<string, any> | null;
    const base = emptyMap();
    if (raw) {
      for (const r of ALL_ROPES) {
        const v = raw[String(r)];
        if (v) base[r] = typeof v === "string" ? JSON.parse(v) : v;
      }
    }
    return base;
  }
  async set(rope: RopeId, state: RopeState, by: string) {
    const entry: RopeEntry = { state, updatedAt: Date.now(), by };
    await this.redis.hset(this.key, { [String(rope)]: JSON.stringify(entry) });
  }
}

function createStore(): Store {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    const { Redis } = require("@upstash/redis");
    return new RedisStore(new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    }));
  }
  return new MemoryStore();
}

const g = globalThis as unknown as { __rcsStore?: Store };
export const store: Store = g.__rcsStore ?? (g.__rcsStore = createStore());
