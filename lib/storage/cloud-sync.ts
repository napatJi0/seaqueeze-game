import type { GameSession } from "@/types/game";

export async function fetchCloudPlinkoSession(): Promise<{ configured: boolean; session: unknown | null }> {
  try {
    const res = await fetch("/api/sync/plinko", { cache: "no-store" });
    if (!res.ok) return { configured: false, session: null };
    return (await res.json()) as { configured: boolean; session: unknown | null };
  } catch {
    return { configured: false, session: null };
  }
}

export async function pushCloudPlinkoSession(session: GameSession): Promise<void> {
  try {
    await fetch("/api/sync/plinko", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session }),
    });
  } catch {
    // Keep local persistence working even if network/cloud is temporarily unavailable.
  }
}

export async function fetchCloudTayjaiProgress(): Promise<{ configured: boolean; progress: Record<string, string[]> }> {
  try {
    const res = await fetch("/api/sync/tayjai", { cache: "no-store" });
    if (!res.ok) return { configured: false, progress: {} };
    return (await res.json()) as { configured: boolean; progress: Record<string, string[]> };
  } catch {
    return { configured: false, progress: {} };
  }
}

export async function pushCloudTayjaiExecutive(executiveId: string, askedIds: string[]): Promise<void> {
  try {
    await fetch("/api/sync/tayjai", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ executiveId, askedIds }),
    });
  } catch {
    // Ignore transient network errors; localStorage remains updated.
  }
}

export async function clearCloudTayjaiProgress(executiveId?: string): Promise<void> {
  try {
    const url = executiveId
      ? `/api/sync/tayjai?executiveId=${encodeURIComponent(executiveId)}`
      : "/api/sync/tayjai";
    await fetch(url, { method: "DELETE" });
  } catch {
    // Ignore transient network errors.
  }
}
