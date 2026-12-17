import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase";
import { claimRedeemCode } from "@/lib/server-redeem";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Fitur redeem belum dikonfigurasi di server." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Data yang dikirim tidak valid." }, { status: 400 });
  }

  const raw = (body ?? {}) as Record<string, unknown>;
  const outcome = await claimRedeemCode(raw.code, raw.userId);
  if (!outcome.ok) {
    return NextResponse.json({ error: outcome.error }, { status: outcome.status });
  }

  return NextResponse.json(
    { purchase: outcome.purchase },
    { headers: { "Cache-Control": "no-store" } },
  );
}
