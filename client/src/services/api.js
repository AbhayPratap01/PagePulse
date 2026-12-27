const API_URL =
  import.meta.env.VITE_API_URL || "https://pagepulse-backend-qfrv.onrender.com/api";

/** Returns the audit, or throws an Error whose message can be shown to the user. */
export async function auditWebsite(url) {
  let response;

  try {
    response = await fetch(`${API_URL}/audit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
      signal: AbortSignal.timeout(90_000), // The free server can need a minute to wake up.
    });
  } catch {
    throw new Error("The PagePulse server could not be reached. Try again in a moment.");
  }

  const data = await response.json().catch(() => null);

  if (!response.ok || !data) {
    throw new Error(data?.message ?? "The audit failed. Try again in a moment.");
  }

  return data;
}
