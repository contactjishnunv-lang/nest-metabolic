import { cookies } from "next/headers";
import { createInitialPortalState } from "@/lib/portal/demo-data";
import { portalRoles, type PortalRole, type PortalSession } from "@/lib/portal/types";
import { getVerifiedClaims } from "@/lib/supabase/server";

export const DEMO_ROLE_COOKIE = "nest_portal_demo_role";

export function isPortalDemoEnabled() {
  return process.env.NODE_ENV !== "production" || process.env.NEST_PORTAL_DEMO_ENABLED === "true";
}

export function isPortalRole(value: string): value is PortalRole {
  return portalRoles.includes(value as PortalRole);
}

export async function getPortalSession(): Promise<PortalSession | null> {
  if (!isPortalDemoEnabled()) return null;
  if (!await getVerifiedClaims()) return null;
  const role = (await cookies()).get(DEMO_ROLE_COOKIE)?.value;
  if (!role || !isPortalRole(role)) return null;
  const user = createInitialPortalState().users.find((candidate) => candidate.role === role);
  return user ? { role, user } : null;
}

export function rolePath(role: PortalRole) {
  return `/portal/${role}`;
}
