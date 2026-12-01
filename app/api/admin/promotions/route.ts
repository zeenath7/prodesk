import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, verifyAdminSession } from "@/lib/admin-session";
import { getSql } from "@/lib/admin-auth";
import { getPromotions, savePromotions, validatePromotions } from "@/lib/promotions";
import { isSameOrigin } from "@/lib/admin-request";

export const runtime = "nodejs";

async function authenticated(request: NextRequest) {
  return !!(await verifyAdminSession(request.cookies.get(ADMIN_SESSION_COOKIE)?.value ?? ""));
}

export async function GET(request: NextRequest) {
  if (!(await authenticated(request))) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  if (!getSql()) return NextResponse.json({ error: "Neon database is not configured." }, { status: 503 });
  const response = NextResponse.json({ promotions: await getPromotions() });
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function PUT(request: NextRequest) {
  if (!(await authenticated(request))) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  let promotions;
  try {
    const body = await request.json();
    promotions = validatePromotions(body.promotions);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid promotions." }, { status: 400 });
  }
  try {
    await savePromotions(promotions);
    const response = NextResponse.json({ promotions });
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch {
    return NextResponse.json({ error: "Could not save promotions. Check the Neon database configuration." }, { status: 503 });
  }
}
