export function safeAuthDestination(value: unknown, fallback = "/portal") {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  try {
    const url = new URL(value, "https://nest.local");
    if (url.origin !== "https://nest.local") return fallback;
    if (!["/assessment", "/onboarding", "/portal", "/reset-password", "/know-your-numbers"].some(path => url.pathname === path || (path === "/portal" && url.pathname.startsWith("/portal/")))) return fallback;
    return url.pathname + url.search;
  } catch { return fallback; }
}
