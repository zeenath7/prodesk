import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_CLEARED_COOKIE } from "@/lib/admin-session";
import { isSameOrigin } from "@/lib/admin-request";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const response = NextResponse.json({ ok: true });
  response.headers.set("Set-Cookie", ADMIN_SESSION_CLEARED_COOKIE);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
