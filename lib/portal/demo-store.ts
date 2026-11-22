import "server-only";

import { createClient } from "@/lib/supabase/server";
import { permissionMatrix, PortalAccessError } from "@/lib/portal/permissions";
import type { PortalSession, PortalSnapshot } from "@/lib/portal/types";
import type { PortalMutation } from "@/lib/portal/mutations";
import type { IntakeRecord } from "@/lib/intake";

export type { PortalMutation } from "@/lib/portal/mutations";

export function databaseError(error: { code?: string; message: string }): never {
  if (error.code === "42501") throw new PortalAccessError(error.message, 403);
  if (error.code === "28000" || error.code === "PGRST301") throw new PortalAccessError("Authentication required.", 401);
  if (error.code?.startsWith("22")) throw new PortalAccessError("The requested portal action is invalid.", 400);
  if (error.code === "23505") throw new PortalAccessError("This submission reference was already used. Refresh before starting a different submission.", 409);
  if (error.code === "23514") throw new PortalAccessError("Check the submitted profile values.", 400);
  console.error("Portal database request failed", { code: error.code });
  throw new PortalAccessError("The care database is temporarily unavailable. Please try again.", 503);
}

export function withPermissions(snapshot: Omit<PortalSnapshot, "permissions">, session: PortalSession, intakeAssessments: IntakeRecord[]): PortalSnapshot {
  return { ...snapshot, permissions: permissionMatrix[session.role], canSwitchDemoRoles: session.canSwitchDemoRoles, intakeAssessments };
}

export async function readPortalSnapshot(session: PortalSession): Promise<PortalSnapshot> {
  const supabase = await createClient();
  const [{ data, error }, intake] = await Promise.all([
    supabase.rpc(session.canSwitchDemoRoles ? "portal_snapshot" : "portal_live_snapshot", { p_role: session.role }),
    supabase.rpc("assessment_list", { p_role: session.role }),
  ]);
  if (error) databaseError(error);
  if (intake.error) databaseError(intake.error);
  return withPermissions(data as unknown as Omit<PortalSnapshot, "permissions">, session, intake.data as unknown as IntakeRecord[]);
}

export async function mutatePortalState(session: PortalSession, mutation: PortalMutation): Promise<PortalSnapshot> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("portal_mutate", { p_role: session.role, mutation });
  if (error) databaseError(error);
  const intake = await supabase.rpc("assessment_list", { p_role: session.role });
  if (intake.error) databaseError(intake.error);
  return withPermissions(data as unknown as Omit<PortalSnapshot, "permissions">, session, intake.data as unknown as IntakeRecord[]);
}
