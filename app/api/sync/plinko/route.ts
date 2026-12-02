import { NextResponse } from "next/server";
import { cloudDeleteKey, cloudGetJson, cloudSetJson, isCloudKvConfigured } from "@/lib/storage/cloud-kv";
import { gameSessionSchema } from "@/lib/validation/schemas";

const PLINKO_SESSION_KEY = "seaqueeze:plinko:session";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isCloudKvConfigured()) {
    return NextResponse.json({ configured: false, session: null }, { headers: { "Cache-Control": "no-store" } });
  }
  try {
    const session = await cloudGetJson(PLINKO_SESSION_KEY);
    return NextResponse.json({ configured: true, session }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ configured: true, session: null, error: "cloud_read_failed" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!isCloudKvConfigured()) {
    return NextResponse.json({ configured: false, ok: false });
  }
  try {
    const body = (await request.json()) as { session?: unknown };
    const parsed = gameSessionSchema.safeParse(body?.session ?? body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "invalid_session" }, { status: 400 });
    }
    await cloudSetJson(PLINKO_SESSION_KEY, parsed.data);
    return NextResponse.json({ configured: true, ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "cloud_write_failed" }, { status: 500 });
  }
}

export async function DELETE() {
  if (!isCloudKvConfigured()) {
    return NextResponse.json({ configured: false, ok: false });
  }
  try {
    await cloudDeleteKey(PLINKO_SESSION_KEY);
    return NextResponse.json({ configured: true, ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "cloud_delete_failed" }, { status: 500 });
  }
}
