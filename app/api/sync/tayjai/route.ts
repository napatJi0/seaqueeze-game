import { NextResponse } from "next/server";
import { z } from "zod";
import { cloudDeleteKey, cloudGetJson, cloudSetJson, isCloudKvConfigured } from "@/lib/storage/cloud-kv";

const TAYJAI_PROGRESS_KEY = "seaqueeze:tayjai:progress";

export const dynamic = "force-dynamic";

const putSchema = z.object({
  executiveId: z.string().min(1),
  askedIds: z.array(z.string()),
});

export async function GET() {
  if (!isCloudKvConfigured()) {
    return NextResponse.json({ configured: false, progress: {} }, { headers: { "Cache-Control": "no-store" } });
  }
  try {
    const progress = (await cloudGetJson<Record<string, string[]>>(TAYJAI_PROGRESS_KEY)) ?? {};
    return NextResponse.json({ configured: true, progress }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ configured: true, progress: {}, error: "cloud_read_failed" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!isCloudKvConfigured()) {
    return NextResponse.json({ configured: false, ok: false });
  }
  try {
    const body = await request.json();
    const parsed = putSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "invalid_payload" }, { status: 400 });
    }
    const current = (await cloudGetJson<Record<string, string[]>>(TAYJAI_PROGRESS_KEY)) ?? {};
    const updated: Record<string, string[]> = {
      ...current,
      [parsed.data.executiveId]: parsed.data.askedIds,
    };
    await cloudSetJson(TAYJAI_PROGRESS_KEY, updated);
    return NextResponse.json({ configured: true, ok: true, progress: updated });
  } catch {
    return NextResponse.json({ ok: false, error: "cloud_write_failed" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isCloudKvConfigured()) {
    return NextResponse.json({ configured: false, ok: false });
  }
  try {
    const { searchParams } = new URL(request.url);
    const executiveId = searchParams.get("executiveId");
    if (executiveId) {
      const current = (await cloudGetJson<Record<string, string[]>>(TAYJAI_PROGRESS_KEY)) ?? {};
      const updated = { ...current };
      delete updated[executiveId];
      await cloudSetJson(TAYJAI_PROGRESS_KEY, updated);
      return NextResponse.json({ configured: true, ok: true, progress: updated });
    }
    await cloudDeleteKey(TAYJAI_PROGRESS_KEY);
    return NextResponse.json({ configured: true, ok: true, progress: {} });
  } catch {
    return NextResponse.json({ ok: false, error: "cloud_delete_failed" }, { status: 500 });
  }
}
