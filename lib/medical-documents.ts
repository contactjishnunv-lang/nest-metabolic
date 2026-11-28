export const medicalDocumentLimit = 4 * 1024 * 1024;
export const medicalDocumentBucket = "nest-medical-documents";
export const medicalDocumentKinds = ["lab-report", "prescription"] as const;
export const medicalDocumentConsentVersion = "medical-document-preview-v1";
export const medicalDocumentConsent = "I agree to have this fictional file scanned and stored with my assessment so my assigned doctor can review it.";
export type MedicalDocumentKind = (typeof medicalDocumentKinds)[number];
export type MedicalDocument = {
  id: string;
  kind: MedicalDocumentKind;
  file_name: string;
  size_bytes: number;
  created_at: string;
};

export function detectDocumentType(bytes: Uint8Array) {
  const startsWith = (signature: number[]) => signature.every((byte, index) => bytes[index] === byte);
  if (startsWith([0x25, 0x50, 0x44, 0x46, 0x2d])) return "application/pdf";
  if (startsWith([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  return null;
}
