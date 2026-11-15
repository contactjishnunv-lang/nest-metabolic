import { NextResponse } from "next/server";
import { DEMO_ROLE_COOKIE, isPortalDemoEnabled, isPortalRole, rolePath } from "@/lib/portal/demo-session";
import { getVerifiedClaims } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  return origin === publicOrigin(request);
}

function publicOrigin(request: Request) {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return new URL(request.url).origin;
  const protocol = request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol.replace(":", "");
  return `${protocol}://${host}`;
}

export async function POST(request: Request) {
  if (!isPortalDemoEnabled()) return NextResponse.json({ error: "The portal demo is disabled in this environment." }, { status: 404 });
  if (!await getVerifiedClaims()) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (!sameOrigin(request)) return NextResponse.json({ error: "Cross-origin demo session requests are not allowed." }, { status: 403 });

  const contentType = request.headers.get("content-type") ?? "";
  const role = contentType.includes("application/json")
    ? String((await request.json() as { role?: unknown }).role ?? "")
    : String((await request.formData()).get("role") ?? "");

  if (!isPortalRole(role)) return NextResponse.json({ error: "Unknown demo role." }, { status: 400 });

  const response = contentType.includes("application/json")
    ? NextResponse.json({ ok: true, destination: rolePath(role) })
    : NextResponse.redirect(new URL(rolePath(role), publicOrigin(request)), 303);

  response.cookies.set(DEMO_ROLE_COOKIE, role, {
    httpOnly: true,
    sameSite: "strict",
    secure: new URL(request.url).protocol === "https:",
    maxAge: 60 * 60 * 4,
    path: "/",
    priority: "high",
  });
  return response;
}

export async function DELETE(request: Request) {
  if (!await getVerifiedClaims()) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (!sameOrigin(request)) return NextResponse.json({ error: "Cross-origin demo session requests are not allowed." }, { status: 403 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(DEMO_ROLE_COOKIE, "", { httpOnly: true, sameSite: "strict", secure: new URL(request.url).protocol === "https:", maxAge: 0, path: "/" });
  return response;
}
