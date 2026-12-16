import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { STORAGE_BUCKET, getSupabase, isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
};

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "Sesi admin berakhir. Login ulang lalu coba lagi." },
      { status: 401 },
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Database dan storage Supabase belum dikonfigurasi di server." },
      { status: 503 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Berkas tidak dapat dibaca." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Berkas gambar tidak ditemukan." }, { status: 400 });
  }

  const extension = EXTENSIONS[file.type];
  if (!extension) {
    return NextResponse.json(
      { error: "Format gambar harus JPG, PNG, atau WebP." },
      { status: 400 },
    );
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "Ukuran gambar terlalu besar. Maksimal 3 MB setelah dikompres." },
      { status: 413 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const path = `products/${Date.now()}-${randomUUID()}.${extension}`;

  try {
    const supabase = getSupabase();
    let upload = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(path, buffer, {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: false,
      });

    if (upload.error && upload.error.message.includes("Bucket not found")) {
      // Buat bucket publik otomatis bila schema.sql belum sempat membuatnya.
      const created = await supabase.storage.createBucket(STORAGE_BUCKET, {
        public: true,
      });
      if (created.error && !created.error.message.includes("already exists")) {
        console.error("Gagal membuat bucket storage:", created.error);
      } else {
        upload = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(path, buffer, {
            contentType: file.type,
            cacheControl: "31536000",
            upsert: false,
          });
      }
    }

    if (upload.error) {
      console.error("Storage menolak unggahan:", upload.error);
      const detail = upload.error.message;
      if (detail.includes("Bucket not found")) {
        return NextResponse.json(
          {
            error: `Bucket storage "${STORAGE_BUCKET}" belum ada dan gagal dibuat otomatis. Buat bucket publik dengan nama itu di Supabase. (${detail})`,
          },
          { status: 500 },
        );
      }
      const hint = /row-level security|not authorized|invalid|jwt|api key|unauthorized/i.test(
        detail,
      )
        ? " Periksa SUPABASE_SERVICE_ROLE_KEY di Vercel: harus service_role key, bukan anon/publishable key."
        : "";
      return NextResponse.json(
        {
          error: `Gambar gagal diunggah ke Supabase Storage. Detail: ${detail}.${hint}`,
        },
        { status: 500 },
      );
    }

    const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
    return NextResponse.json({ url: data.publicUrl });
  } catch (error) {
    console.error("Gagal mengunggah gambar:", error);
    return NextResponse.json(
      { error: "Gambar gagal diunggah ke Supabase Storage." },
      { status: 500 },
    );
  }
}
