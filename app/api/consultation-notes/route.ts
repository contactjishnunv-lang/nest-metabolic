import { z } from "zod";
import { consultationChangeSchema } from "@/lib/portal/consultation-notes";
import { databaseError } from "@/lib/portal/demo-store";
import { PortalAccessError } from "@/lib/portal/permissions";
import { intakeFailure, readIntakeBody, requireIntakeIdentity } from "@/lib/server/intake-http";
import { createClient } from "@/lib/supabase/server";

async function requestNote(request: Request, write: boolean) {
  try {
    await requireIntakeIdentity();
    const change = write ? await readIntakeBody(request, consultationChangeSchema) : undefined;
    const booking = z.string().uuid().safeParse(change?.bookingId ?? new URL(request.url).searchParams.get("booking"));
    if (!booking.success) throw new PortalAccessError("Choose a consultation booking.", 400);
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("portal_consultation_note", {
      p_booking_id: booking.data,
      ...(change && { p_change: change }),
    });
    if (error?.code === "P0001") throw new PortalAccessError(error.message, 409);
    if (error?.code === "22023") throw new PortalAccessError(error.message, 400);
    if (error) databaseError(error);
    return Response.json({ note: data }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return intakeFailure(error);
  }
}

export async function GET(request: Request) {
  return requestNote(request, false);
}

export async function POST(request: Request) {
  return requestNote(request, true);
}
