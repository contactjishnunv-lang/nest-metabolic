import { cookies } from "next/headers";
import { portalRoles, type PortalRole, type PortalSession } from "@/lib/portal/types";
import { createClient, getVerifiedClaims } from "@/lib/supabase/server";
import { databaseError } from "@/lib/portal/demo-store";

export const DEMO_ROLE_COOKIE = "nest_portal_demo_role";

export function isPortalDemoEnabled() {
  return process.env.NODE_ENV !== "production" || process.env.NEST_PORTAL_DEMO_ENABLED === "true";
}

export function isPortalRole(value: string): value is PortalRole {
  return portalRoles.includes(value as PortalRole);
}

export async function getPortalSession(): Promise<PortalSession | null> {
  if (!await getVerifiedClaims()) return null;
  const role = (await cookies()).get(DEMO_ROLE_COOKIE)?.value;
  const account = await getPortalAccount(isPortalDemoEnabled() && role && isPortalRole(role) ? role : undefined);
  if (account?.canSwitchDemoRoles && isPortalDemoEnabled() && !role) return null;
  return account ? { ...account, canSwitchDemoRoles: account.canSwitchDemoRoles && isPortalDemoEnabled() } : null;
}

export async function getPortalAccount(role?: PortalRole): Promise<PortalSession | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("portal_session", role ? { p_role: role } : {});
  if (error?.code === "42501") return null;
  if (error) databaseError(error);
  return data as unknown as PortalSession;
}

export function rolePath(role: PortalRole) {
  return `/portal/${role}`;
}
