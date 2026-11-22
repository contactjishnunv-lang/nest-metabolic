"use client";

import { useFormStatus } from "react-dom";

export function PasswordSubmit({ reset }: { reset: boolean }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending}>{pending ? "Please wait…" : reset ? "Save new password" : "Send reset link"}</button>;
}
