// Shared config & types. No Node-only imports — safe on the client.

export type RopeId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type RopeState =
  | "accel_release"
  | "release"
  | "stop"
  | "pull"
  | "accel_pull"
  | "tie";

export const DEFAULT_STATE: RopeState = "stop";

export interface StateMeta {
  state: RopeState;
  label: string;
  color: string;
  text: string;
  arrow: "up" | "down" | "none" | "knot";
}

// Ordered: courtyard (中庭) → wall (圍牆).
// eat-leader sees this reversed; lab-leader sees it left-to-right.
export const STATE_ORDER: StateMeta[] = [
  { state: "accel_release", label: "加速放", color: "#15803d", text: "#ffffff", arrow: "up"   },
  { state: "release",       label: "放",     color: "#4ade80", text: "#052e16", arrow: "up"   },
  { state: "stop",          label: "停",     color: "#f0f0f0", text: "#111111", arrow: "none" },
  { state: "pull",          label: "拉",     color: "#f87171", text: "#450a0a", arrow: "down" },
  { state: "accel_pull",    label: "加速拉", color: "#b91c1c", text: "#ffffff", arrow: "down" },
  { state: "tie",           label: "綁結",   color: "#2563eb", text: "#ffffff", arrow: "knot" },
];

export const STATE_BY_ID: Record<RopeState, StateMeta> = STATE_ORDER.reduce(
  (acc, m) => { acc[m.state] = m; return acc; },
  {} as Record<RopeState, StateMeta>
);

export type Side = "eat" | "lab";

export type RopeCommanderId = "A" | "B" | "C" | "D";
export type LeaderId = "eat-leader" | "lab-leader";
export type RoleId = RopeCommanderId | LeaderId;

export interface RopeCommanderDef {
  kind: "rope";
  id: RopeCommanderId;
  // [left-panel rope, right-panel rope] as the coordinator faces the courtyard
  ropes: [RopeId, RopeId];
  side: Side;
  label: string;
}

export interface LeaderDef {
  kind: "leader";
  id: LeaderId;
  ropes: RopeId[];
  // top-to-bottom order on screen (學務處→操場)
  displayOrder: RopeId[];
  side: Side;
  label: string;
}

export type RoleDef = RopeCommanderDef | LeaderDef;

// A & C: north wall facing south → left=east=smaller #, right=west=larger #
// B & D: south wall facing north → left=west=larger #, right=east=smaller #
export const ROPE_COMMANDERS: Record<RopeCommanderId, RopeCommanderDef> = {
  A: { kind: "rope", id: "A", ropes: [1, 2], side: "eat", label: "繩指揮 A（繩 1·2）" },
  C: { kind: "rope", id: "C", ropes: [5, 6], side: "eat", label: "繩指揮 C（繩 5·6）" },
  B: { kind: "rope", id: "B", ropes: [4, 3], side: "lab", label: "繩指揮 B（繩 4·3）" },
  D: { kind: "rope", id: "D", ropes: [8, 7], side: "lab", label: "繩指揮 D（繩 8·7）" },
};

export const LEADERS: Record<LeaderId, LeaderDef> = {
  "eat-leader": {
    kind: "leader", id: "eat-leader", side: "eat",
    ropes: [1, 2, 5, 6],
    displayOrder: [1, 2, 5, 6], // 學務處(top)→操場(bottom)
    label: "早餐側總指揮（繩 1·2·5·6）",
  },
  "lab-leader": {
    kind: "leader", id: "lab-leader", side: "lab",
    ropes: [3, 4, 7, 8],
    displayOrder: [3, 4, 7, 8], // 學務處(top)→操場(bottom)
    label: "實驗側總指揮（繩 3·4·7·8）",
  },
};

export const ALL_ROLES: Record<RoleId, RoleDef> = {
  ...ROPE_COMMANDERS,
  ...LEADERS,
};

export const ALL_ROPES: RopeId[] = [1, 2, 3, 4, 5, 6, 7, 8];

export function isLeader(id: string): id is LeaderId {
  return id === "eat-leader" || id === "lab-leader";
}

export function isRopeCommander(id: string): id is RopeCommanderId {
  return id === "A" || id === "B" || id === "C" || id === "D";
}

export function leaderForRope(rope: RopeId): LeaderId {
  return LEADERS["eat-leader"].ropes.includes(rope) ? "eat-leader" : "lab-leader";
}

// eat-leader's slider is mirrored (rope# on right, 綁結 on left)
// lab-leader's slider is normal (rope# on left, 綁結 on right)
export function isMirrored(side: Side): boolean {
  return side === "eat";
}
