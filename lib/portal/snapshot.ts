import { readPortalSnapshot } from "@/lib/portal/demo-store";

// Filtering and note redaction are enforced inside Supabase, before data leaves it.
export const getPortalSnapshot = readPortalSnapshot;
