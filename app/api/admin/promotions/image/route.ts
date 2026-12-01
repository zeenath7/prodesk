import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { ADMIN_SESSION_COOKIE, verifyAdminSession } from "@/lib/admin-session";
import { getBlobToken } from "@/lib/product-images";

export const runtime = "nodejs";

const MAX_BYTES = 4 * 1024 * 1024;

export async function POST(request: NextRequest) {
  if (!(await verifyAdminSession(request.cookies.get(ADMIN_SESSION_COOKIE)?.value ?? ""))) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }
  const token = getBlobToken();
  if (!token) return NextResponse.json({ error: "Image uploads require a Vercel Blob store." }, { status: 503 });
  let file: File | null = null;
  try {
    const form = await request.formData();
    const entry = form.get("file");
    file = entry instanceof File ? entry : null;
  } catch {
    return NextResponse.json({ error: "Invalid upload body." }, { status: 400 });
  }
  if (!file || file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Choose an image smaller than 4 MB." }, { status: 400 });
  }
  const ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as Record<string, string>)[file.type];
  if (!ext) return NextResponse.json({ error: "Only JPEG, PNG and WebP images are allowed." }, { status: 400 });
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const png = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const webp = String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  if (!(ext === "jpg" && jpeg || ext === "png" && png || ext === "webp" && webp)) {
    return NextResponse.json({ error: "The file does not match its image format." }, { status: 400 });
  }
  try {
    const blob = await put(`promotions/${randomUUID()}.${ext}`, file, { access: "public", token, contentType: file.type });
    const response = NextResponse.json({ url: blob.url });
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch {
    return NextResponse.json({ error: "Image upload failed. Try again later." }, { status: 502 });
  }
}
