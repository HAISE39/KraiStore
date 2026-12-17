import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase";
import {
  createRedeemCode,
  deleteRedeemCode,
  readRedeemAdminData,
  updateRedeemCode,
} from "@/lib/server-redeem";

export const dynamic = "force-dynamic";

const UNAUTHENTICATED = {
  error: "Sesi admin berakhir. Login ulang lalu coba lagi.",
};

const NOT_CONFIGURED = {
  error:
    "Database belum dikonfigurasi di server. Atur NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY.",
};

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

async function readJson(request: NextRequest): Promise<Record<string, unknown> | null> {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(UNAUTHENTICATED, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json(NOT_CONFIGURED, { status: 503 });
  }
  try {
    const data = await readRedeemAdminData();
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Gagal membaca data redeem:", error);
    return NextResponse.json(
      { error: messageOf(error, "Data redeem gagal dimuat.") },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(UNAUTHENTICATED, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json(NOT_CONFIGURED, { status: 503 });
  }
  const body = await readJson(request);
  if (!body) {
    return NextResponse.json({ error: "Data yang dikirim tidak valid." }, { status: 400 });
  }
  try {
    const code = await createRedeemCode(body);
    return NextResponse.json({ code }, { status: 201 });
  } catch (error) {
    const message = messageOf(error, "Kode redeem gagal dibuat.");
    const setup = message.includes("schema.sql");
    return NextResponse.json({ error: message }, { status: setup ? 503 : 400 });
  }
}

export async function PUT(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(UNAUTHENTICATED, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json(NOT_CONFIGURED, { status: 503 });
  }
  const body = await readJson(request);
  if (!body) {
    return NextResponse.json({ error: "Data yang dikirim tidak valid." }, { status: 400 });
  }
  const id = typeof body.id === "string" ? body.id : "";
  try {
    const code = await updateRedeemCode(id, body);
    return NextResponse.json({ code });
  } catch (error) {
    const message = messageOf(error, "Kode redeem gagal diperbarui.");
    const setup = message.includes("schema.sql");
    const notFound = message === "Kode redeem tidak ditemukan.";
    return NextResponse.json(
      { error: message },
      { status: setup ? 503 : notFound ? 404 : 400 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(UNAUTHENTICATED, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json(NOT_CONFIGURED, { status: 503 });
  }
  const body = await readJson(request);
  const id = typeof body?.id === "string" ? body.id : "";
  try {
    await deleteRedeemCode(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Gagal menghapus kode redeem:", error);
    return NextResponse.json(
      { error: messageOf(error, "Kode redeem gagal dihapus.") },
      { status: 400 },
    );
  }
}
