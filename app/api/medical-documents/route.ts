import { z } from "zod";
import { medicalDocumentBucket, medicalDocumentConsentVersion, medicalDocumentKinds } from "@/lib/medical-documents";
import { databaseError } from "@/lib/portal/demo-store";
import { PortalAccessError } from "@/lib/portal/permissions";
import { intakeFailure, requireIntakeIdentity, requireIntakeOrigin } from "@/lib/server/intake-http";
import { getDocumentService, readMedicalDocument, scanMedicalDocument } from "@/lib/server/medical-documents";
import { createClient } from "@/lib/supabase/server";

const metadata = "id,kind,file_name,size_bytes,created_at";
const privateHeaders = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const uploadParameters = z.object({ assessment: z.string().uuid(), kind: z.enum(medicalDocumentKinds) });

export async function GET(request: Request) {
  try {
    const actorId = await requireIntakeIdentity();
    const params = new URL(request.url).searchParams;
    const supabase = await createClient();
    if (params.has("download")) {
      const id = z.string().uuid().safeParse(params.get("download"));
      if (!id.success) throw new PortalAccessError("Document not found.", 404);
      const { data: document, error } = await supabase.from("portal_medical_documents")
        .select("id,content_type").eq("id", id.data).maybeSingle();
      if (error) databaseError(error);
      if (!document) throw new PortalAccessError("Document not found.", 404);

      const service = getDocumentService();
      const file = await service.storage.from(medicalDocumentBucket).download(document.id);
      if (file.error) throw new PortalAccessError("The document could not be downloaded. Try again.", 503);
      const currentAccess = await supabase.from("portal_medical_documents").select("id").eq("id", document.id).maybeSingle();
      if (currentAccess.error) databaseError(currentAccess.error);
      if (!currentAccess.data) throw new PortalAccessError("Document not found.", 404);
      const audit = await service.from("portal_medical_document_access").insert({
        document_id: document.id, actor_id: actorId, action: "download",
      });
      if (audit.error) databaseError(audit.error);
      const extension = document.content_type === "application/pdf" ? "pdf" : document.content_type === "image/png" ? "png" : "jpg";
      return new Response(file.data, {
        headers: {
          ...privateHeaders,
          "Content-Type": document.content_type,
          "Content-Disposition": `attachment; filename="medical-document.${extension}"`,
        },
      });
    }

    const assessment = z.string().uuid().safeParse(params.get("assessment"));
    if (!assessment.success) throw new PortalAccessError("Choose an assessment.", 400);
    const { data, error } = await supabase.from("portal_medical_documents")
      .select(metadata).eq("assessment_id", assessment.data).order("created_at", { ascending: false });
    if (error) databaseError(error);
    return Response.json({ documents: data }, { headers: privateHeaders });
  } catch (error) {
    return intakeFailure(error);
  }
}

export async function POST(request: Request) {
  try {
    const actorId = await requireIntakeIdentity();
    requireIntakeOrigin(request);
    if (request.headers.get("x-document-consent") !== medicalDocumentConsentVersion) {
      throw new PortalAccessError("Accept the medical document notice before uploading.", 400);
    }
    const params = new URL(request.url).searchParams;
    const parameters = uploadParameters.safeParse({ assessment: params.get("assessment"), kind: params.get("kind") });
    if (!parameters.success) throw new PortalAccessError("Choose an assessment and document type.", 400);
    const { assessment, kind } = parameters.data;
    let name: string;
    try {
      name = decodeURIComponent(request.headers.get("x-document-name") ?? "")
        .replace(/[\x00-\x1f\x7f/\\]/g, "").trim();
    } catch {
      throw new PortalAccessError("Choose a file with a valid name.", 400);
    }
    if (!name || [...name].length > 180) throw new PortalAccessError("Choose a file name of 180 characters or fewer.", 400);
    const supabase = await createClient();
    const access = await supabase.rpc("portal_can_upload_medical_document", { p_assessment_id: assessment });
    if (access.error) databaseError(access.error);
    if (!access.data) throw new PortalAccessError("Only the patient who submitted this assessment can add documents.", 403);

    const service = getDocumentService();
    const { bytes, contentType } = await readMedicalDocument(request);
    await scanMedicalDocument(bytes, contentType);
    const currentAccess = await supabase.rpc("portal_can_upload_medical_document", { p_assessment_id: assessment });
    if (currentAccess.error) databaseError(currentAccess.error);
    if (!currentAccess.data) throw new PortalAccessError("Your access to this assessment has changed.", 403);

    const id = crypto.randomUUID();
    const bucket = service.storage.from(medicalDocumentBucket);
    const upload = await bucket.upload(id, bytes, { contentType, upsert: false });
    if (upload.error) throw new PortalAccessError("The document could not be saved. Try again.", 503);
    const result = await service.from("portal_medical_documents").insert({
      id, assessment_id: assessment, uploader_id: actorId, kind, file_name: name,
      content_type: contentType, size_bytes: bytes.byteLength, consent_version: medicalDocumentConsentVersion,
    }).select(metadata).single();
    if (result.error) {
      // Only remove the object for a definite Postgres rejection.
      if (/^23[0-9A-Z]{3}$/.test(result.error.code)) await bucket.remove([id]);
      databaseError(result.error);
    }
    return Response.json({ document: result.data }, { status: 201, headers: privateHeaders });
  } catch (error) {
    return intakeFailure(error);
  }
}
