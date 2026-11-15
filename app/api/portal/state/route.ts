import { z } from "zod";
import { getPortalSession } from "@/lib/portal/demo-session";
import { mutatePortalState } from "@/lib/portal/demo-store";
import { PortalAccessError } from "@/lib/portal/permissions";
import { getPortalSnapshot } from "@/lib/portal/snapshot";

export const dynamic = "force-dynamic";

const mutationSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("appointment.reschedule"), appointmentId: z.string().min(1), startsAt: z.string().datetime({ offset: true }) }),
  z.object({ action: z.literal("appointment.complete"), appointmentId: z.string().min(1) }),
  z.object({ action: z.literal("review.submit"), consent: z.literal(true), medicationCount: z.number().int().min(0).max(30), concerns: z.array(z.string().min(1).max(120)).max(12), patientQuestions: z.array(z.string().min(1).max(240)).max(12) }),
  z.object({ action: z.literal("review.assign"), reviewId: z.string().min(1), pharmacistId: z.string().min(1) }),
  z.object({ action: z.literal("review.complete"), reviewId: z.string().min(1), summary: z.string().min(10).max(500) }),
  z.object({ action: z.literal("consultation.book"), consent: z.literal(true), startsAt: z.string().datetime({ offset: true }), presentingConcern: z.string().min(10).max(500) }),
  z.object({ action: z.literal("consultation.complete"), consultationId: z.string().min(1), patientSummary: z.string().min(10).max(500), referNutrition: z.boolean(), referFitness: z.boolean() }),
  z.object({ action: z.literal("nutrition.save"), planId: z.string().min(1), notes: z.string().min(10).max(1000) }),
  z.object({ action: z.literal("nutrition.publish"), planId: z.string().min(1) }),
  z.object({ action: z.literal("nutrition.followup"), planId: z.string().min(1), followUp: z.string().min(10).max(500) }),
  z.object({ action: z.literal("fitness.save"), planId: z.string().min(1), restrictions: z.array(z.string().min(1).max(240)).min(1).max(12) }),
  z.object({ action: z.literal("fitness.publish"), planId: z.string().min(1) }),
  z.object({ action: z.literal("fitness.followup"), planId: z.string().min(1), followUp: z.string().min(10).max(500) }),
  z.object({ action: z.literal("escalation.create"), patientId: z.string().min(1), concern: z.string().min(10).max(500) }),
  z.object({ action: z.literal("escalation.acknowledge"), escalationId: z.string().min(1), response: z.string().min(10).max(500) }),
  z.object({ action: z.literal("prescription.submit"), consent: z.literal(true), prescriptionReference: z.string().min(6).max(80), coldChainRequired: z.boolean() }),
  z.object({ action: z.literal("prescription.verify"), requestId: z.string().min(1), stock: z.enum(["available", "limited", "unavailable"]) }),
  z.object({ action: z.literal("quotation.issue"), requestId: z.string().min(1), productPrice: z.number().int().min(1).max(100000) }),
  z.object({ action: z.literal("quotation.accept"), quotationId: z.string().min(1) }),
  z.object({ action: z.literal("fulfilment.advance"), requestId: z.string().min(1) }),
  z.object({ action: z.literal("demo.reset") }),
]);

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return false;
  const protocol = request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol.replace(":", "");
  return origin === `${protocol}://${host}`;
}

export async function GET() {
  try {
    const session = await getPortalSession();
    if (!session) return Response.json({ error: "Sign in with an assigned portal account and choose your workspace." }, { status: 401 });
    return Response.json(await getPortalSnapshot(session), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof PortalAccessError) return Response.json({ error: error.message }, { status: error.status });
    throw error;
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Cross-origin portal actions are not allowed." }, { status: 403 });
  try {
    const session = await getPortalSession();
    if (!session) return Response.json({ error: "Sign in with an assigned portal account and choose your workspace." }, { status: 401 });
    const parsed = mutationSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return Response.json({ error: "The requested portal action is invalid.", details: parsed.error.flatten() }, { status: 400 });
    const snapshot = await mutatePortalState(session, parsed.data);
    return Response.json(snapshot, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof PortalAccessError) return Response.json({ error: error.message }, { status: error.status });
    throw error;
  }
}
