import { NextRequest, NextResponse } from "next/server";
import { ALL_ROPES, RopeId, RopeState, STATE_BY_ID, isLeader, leaderForRope } from "@/lib/config";
import { verifyToken } from "@/lib/auth";
import { store } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getToken(req: NextRequest) {
  const auth = req.headers.get("authorization");
  return auth?.startsWith("Bearer ") ? auth.slice(7) : null;
}

export async function GET(req: NextRequest) {
  const v = verifyToken(getToken(req));
  if (!v) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const states = await store.getAll();
  return NextResponse.json({ states, serverTime: Date.now() });
}

export async function POST(req: NextRequest) {
  const v = verifyToken(getToken(req));
  if (!v) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!isLeader(v.role))
    return NextResponse.json({ error: "只有總指揮可以下達命令" }, { status: 403 });

  let body: { rope?: number; state?: string };
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: "bad request" }, { status: 400 }); }

  const rope = body.rope as RopeId;
  const state = body.state as RopeState;

  if (!ALL_ROPES.includes(rope))
    return NextResponse.json({ error: "unknown rope" }, { status: 400 });
  if (!state || !(state in STATE_BY_ID))
    return NextResponse.json({ error: "unknown state" }, { status: 400 });
  if (leaderForRope(rope) !== v.role)
    return NextResponse.json({ error: "這條繩不歸你管" }, { status: 403 });

  await store.set(rope, state, v.role);
  return NextResponse.json({ ok: true });
}
