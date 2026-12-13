import { databaseError } from "@/lib/portal/demo-store";
import { PortalAccessError } from "@/lib/portal/permissions";
import { referralHandoffChangeSchema } from "@/lib/portal/referral-handoffs";
import { intakeFailure, readIntakeBody, requireIntakeIdentity } from "@/lib/server/intake-http";
import { createClient } from "@/lib/supabase/server";

async function requestHandoffs(request?: Request) {
  try {
    await requireIntakeIdentity();
    const change = request ? await readIntakeBody(request, referralHandoffChangeSchema) : null;
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("portal_referral_handoffs", { p_change: change });
    if (error?.code === "P0001") throw new PortalAccessError(error.message, 409);
    if (error?.code === "22023") throw new PortalAccessError(error.message, 400);
    if (error) databaseError(error);
    return Response.json(data, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return intakeFailure(error);
  }
}

export async function GET() {
  return requestHandoffs();
}

export async function POST(request: Request) {
  return requestHandoffs(request);
}
