import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { parseStoreData, writeStoreData } from "@/lib/server-store";
import { isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function PUT(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "Sesi admin berakhir. Login ulang agar perubahan dapat disimpan." },
      { status: 401 },
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Database belum dikonfigurasi di server. Atur NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY.",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Data yang dikirim tidak valid." }, { status: 400 });
  }

  let data;
  try {
    data = parseStoreData(body);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Data toko tidak valid.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    await writeStoreData(data);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Gagal menyimpan data toko:", error);
    const message =
      error instanceof Error ? error.message : "Data toko gagal disimpan.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
