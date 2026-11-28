import "server-only";
import { z } from "zod";
import { getVerifiedClaims } from "@/lib/supabase/server";
import { PortalAccessError } from "@/lib/portal/permissions";

export async function requireIntakeIdentity() {
  const claims = await getVerifiedClaims();
  if (!claims?.sub) throw new PortalAccessError("Sign in before continuing.", 401);
  return claims.sub;
}

export function requireIntakeOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const url = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? url.host;
  const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0].trim() ?? url.protocol.slice(0, -1);
  if ((origin && origin !== `${protocol}://${host}`) || request.headers.get("sec-fetch-site") === "cross-site") {
    throw new PortalAccessError("Cross-origin submissions are not allowed.", 403);
  }
}

export async function readIntakeBody<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  requireIntakeOrigin(request);
  if (!request.headers.get("content-type")?.includes("application/json")) throw new PortalAccessError("Send a JSON request.", 415);
  if (Number(request.headers.get("content-length") ?? 0) > 24576) throw new PortalAccessError("The submission is too large.", 413);
  const text = await request.text();
  if (new TextEncoder().encode(text).length > 24576) throw new PortalAccessError("The submission is too large.", 413);
  let body: unknown;
  try { body = JSON.parse(text); } catch { throw new PortalAccessError("The submission is not valid JSON.", 400); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new PortalAccessError(parsed.error.issues[0]?.message ?? "Check the submitted fields.", 400);
  return parsed.data;
}

export function intakeFailure(error: unknown) {
  if (error instanceof PortalAccessError) return Response.json({ error: error.message }, { status: error.status, headers: { "Cache-Control": "no-store" } });
  console.error("Intake request failed");
  return Response.json({ error: "We could not complete the request. Please try again." }, { status: 503 });
}
