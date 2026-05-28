import { NextRequest, NextResponse } from "next/server";
import { ALL_ROLES, RoleId } from "@/lib/config";
import { checkPassword, issueToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: { role?: string; password?: string };
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: "bad request" }, { status: 400 }); }

  const { role, password = "" } = body;
  if (!role || !(role in ALL_ROLES))
    return NextResponse.json({ error: "unknown role" }, { status: 400 });
  if (!checkPassword(role as RoleId, password))
    return NextResponse.json({ error: "密碼錯誤" }, { status: 401 });

  return NextResponse.json({ token: issueToken(role as RoleId), role });
}
