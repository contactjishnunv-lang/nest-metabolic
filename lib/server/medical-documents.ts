import "server-only";

import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "@/lib/supabase/env";
import type { Database } from "@/lib/supabase/database.types";
import { PortalAccessError } from "@/lib/portal/permissions";
import { detectDocumentType, medicalDocumentLimit } from "@/lib/medical-documents";

export function getDocumentService() {
  const key = process.env.SUPABASE_MEDICAL_DOCUMENTS_SERVER_KEY;
  if (!key) throw new PortalAccessError("Private document storage is unavailable.", 503);
  return createClient<Database>(getSupabaseEnv().url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export async function readMedicalDocument(request: Request) {
  if (Number(request.headers.get("content-length")) > medicalDocumentLimit) {
    throw new PortalAccessError("Choose a file of 4 MB or less.", 413);
  }
  const reader = request.body?.getReader();
  if (!reader) throw new PortalAccessError("Choose a file to upload.", 400);
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > medicalDocumentLimit) {
        await reader.cancel().catch(() => undefined);
        throw new PortalAccessError("Choose a file of 4 MB or less.", 413);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const contentType = detectDocumentType(bytes);
  const suppliedType = request.headers.get("content-type");
  if (!contentType || (suppliedType !== "application/octet-stream" && suppliedType !== contentType)) {
    throw new PortalAccessError("Choose a valid PDF, JPEG, or PNG file.", 415);
  }
  return { bytes, contentType };
}

export async function scanMedicalDocument(bytes: Uint8Array<ArrayBuffer>, contentType: string) {
  const url = process.env.MEDICAL_DOCUMENT_SCANNER_URL;
  const token = process.env.MEDICAL_DOCUMENT_SCANNER_TOKEN;
  const localScanner = process.env.NODE_ENV === "development" && url === "http://127.0.0.1:5188/scan";
  if (!url || (!url.startsWith("https://") && !localScanner) || !token) {
    throw new PortalAccessError("Medical document scanning is unavailable.", 503);
  }
  let verdict: unknown;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": contentType },
      body: bytes,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (response.ok) {
      const result: unknown = await response.json();
      if (result && typeof result === "object" && "verdict" in result) verdict = result.verdict;
    }
  } catch {
    throw new PortalAccessError("Medical document scanning is unavailable.", 503);
  }
  if (verdict === "infected") throw new PortalAccessError("This file could not be accepted by the security scanner.", 422);
  if (verdict !== "clean") throw new PortalAccessError("Medical document scanning is unavailable.", 503);
}
