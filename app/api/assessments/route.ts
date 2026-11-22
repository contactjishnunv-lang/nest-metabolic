import { assessmentSubmissionSchema, assessmentUpdateSchema } from "@/lib/intake";
import { createClient } from "@/lib/supabase/server";
import { databaseError } from "@/lib/portal/demo-store";
import { getPortalSession } from "@/lib/portal/demo-session";
import { PortalAccessError } from "@/lib/portal/permissions";
import { intakeFailure, readIntakeBody, requireIntakeIdentity } from "@/lib/server/intake-http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireIntakeIdentity();
    const session = await getPortalSession();
    if (!session) throw new PortalAccessError("Choose an assigned workspace first.", 403);
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("assessment_list", { p_role: session.role });
    if (error) databaseError(error);
    return Response.json({ assessments: data }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return intakeFailure(error); }
}

export async function POST(request: Request) {
  try {
    await requireIntakeIdentity();
    const submission = await readIntakeBody(request, assessmentSubmissionSchema);
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("assessment_submit", { submission });
    if (error) databaseError(error);
    return Response.json(data, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) { return intakeFailure(error); }
}

export async function PATCH(request: Request) {
  try {
    await requireIntakeIdentity();
    const change = await readIntakeBody(request, assessmentUpdateSchema);
    const session = await getPortalSession();
    if (!session) throw new PortalAccessError("Choose an assigned workspace first.", 403);
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("assessment_update", { p_role: session.role, change });
    if (error) databaseError(error);
    const snapshot = await supabase.rpc(session.canSwitchDemoRoles ? "portal_snapshot" : "portal_live_snapshot", { p_role: session.role });
    if (snapshot.error) databaseError(snapshot.error);
    const revision = (snapshot.data as { revision: number }).revision;
    return Response.json({ assessments: data, revision }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return intakeFailure(error); }
}
