import { databaseError } from "@/lib/portal/demo-store";
import { PortalAccessError } from "@/lib/portal/permissions";
import { kynResultsChangeSchema } from "@/lib/know-your-numbers/saved";
import { intakeFailure, readIntakeBody, requireIntakeIdentity } from "@/lib/server/intake-http";
import { createClient, getVerifiedClaims } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/database.types";

const headers = { "Cache-Control": "private, no-store" };

async function call(action: string, payload: { [key: string]: Json | undefined } = {}) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("kyn_saved_results", { p_action: action, p_payload: payload });
  if (error?.code === "P0002") throw new PortalAccessError("Saved result not found.", 404);
  if (error?.code === "23514") throw new PortalAccessError("Check the measurements before saving.", 400);
  if (error) databaseError(error);
  return Response.json(data, { headers });
}

/** List the signed-in person's saved results (oldest first). Signed-out visitors get { signedIn: false }. */
export async function GET() {
  try {
    const claims = await getVerifiedClaims();
    if (!claims?.sub) return Response.json({ signedIn: false }, { headers });
    return await call("list");
  } catch (error) {
    return intakeFailure(error);
  }
}

/** Save (same date replaces), delete one, or delete all. */
export async function POST(request: Request) {
  try {
    await requireIntakeIdentity();
    const change = await readIntakeBody(request, kynResultsChangeSchema);
    if (change.action === "save") return await call("save", change.entry);
    if (change.action === "delete") return await call("delete", { id: change.id });
    return await call("delete-all");
  } catch (error) {
    return intakeFailure(error);
  }
}
