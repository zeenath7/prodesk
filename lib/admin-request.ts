import type { NextRequest } from "next/server";

/** Admin writes must come from this site's browser origin, not another site. */
export function isSameOrigin(request: NextRequest): boolean {
  return request.headers.get("origin") === request.nextUrl.origin;
}
