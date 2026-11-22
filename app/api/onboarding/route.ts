import { onboardingSchema } from "@/lib/intake";
import { createClient } from "@/lib/supabase/server";
import { databaseError } from "@/lib/portal/demo-store";
import { intakeFailure, readIntakeBody, requireIntakeIdentity } from "@/lib/server/intake-http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireIntakeIdentity();
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("patient_profile");
    if (error) databaseError(error);
    return Response.json({ profile: data }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return intakeFailure(error); }
}

export async function POST(request: Request) {
  try {
    await requireIntakeIdentity();
    const profile = await readIntakeBody(request, onboardingSchema);
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("patient_onboard", { profile });
    if (error) databaseError(error);
    return Response.json(data, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) { return intakeFailure(error); }
}
