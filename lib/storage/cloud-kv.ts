/**
 * Lightweight REST client for Upstash Redis / Vercel KV.
 * Uses native fetch with zero extra npm dependencies.
 * Supports both Vercel KV env vars (KV_REST_API_*) and Upstash env vars (UPSTASH_REDIS_REST_*).
 */

interface KvConfig {
  url: string;
  token: string;
}

function getKvConfig(): KvConfig | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

export function isCloudKvConfigured(): boolean {
  return getKvConfig() !== null;
}

async function kvCommand<T = unknown>(command: unknown[]): Promise<T | null> {
  const cfg = getKvConfig();
  if (!cfg) return null;

  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Cloud KV error: ${res.status} ${res.statusText}`);
  }

  const data = (await res.json()) as { result?: T; error?: string };
  if (data.error) throw new Error(data.error);
  return data.result ?? null;
}

export async function cloudGetJson<T = unknown>(key: string): Promise<T | null> {
  const raw = await kvCommand<string | null>(["GET", key]);
  if (!raw || typeof raw !== "string") return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function cloudSetJson(key: string, value: unknown): Promise<void> {
  await kvCommand(["SET", key, JSON.stringify(value)]);
}

export async function cloudDeleteKey(key: string): Promise<void> {
  await kvCommand(["DEL", key]);
}
