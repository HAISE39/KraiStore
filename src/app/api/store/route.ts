import { NextResponse } from "next/server";
import { readStoreData } from "@/lib/server-store";
import { isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Database belum dikonfigurasi di server. Atur NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY.",
      },
      { status: 503 },
    );
  }

  try {
    const data = await readStoreData();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Gagal membaca data toko:", error);
    return NextResponse.json(
      { error: "Gagal membaca data toko dari database. Periksa tabel Supabase." },
      { status: 500 },
    );
  }
}
