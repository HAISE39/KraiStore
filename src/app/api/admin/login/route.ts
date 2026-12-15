import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  createSessionToken,
  isAuthConfigured,
  verifyAdminPassword,
} from "@/lib/auth";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
  }

  const password =
    typeof body === "object" && body !== null && "password" in body
      ? String((body as { password?: unknown }).password ?? "")
      : "";

  if (!password.trim()) {
    return NextResponse.json({ error: "Password wajib diisi." }, { status: 400 });
  }

  if (!isAuthConfigured()) {
    return NextResponse.json(
      {
        error:
          "Autentikasi admin belum dikonfigurasi di server. Atur ADMIN_PASSWORD dan ADMIN_SESSION_SECRET.",
      },
      { status: 500 },
    );
  }

  if (!verifyAdminPassword(password)) {
    // Jeda kecil untuk memperlambat percobaan menebak password.
    await new Promise((resolve) => setTimeout(resolve, 450));
    return NextResponse.json(
      { error: "Password salah. Periksa kembali lalu coba lagi." },
      { status: 401 },
    );
  }

  const token = createSessionToken();
  if (!token) {
    return NextResponse.json(
      { error: "Sesi admin tidak dapat dibuat. Periksa konfigurasi server." },
      { status: 500 },
    );
  }

  const forwardedProto = request.headers.get("x-forwarded-proto");
  const isHttps =
    forwardedProto === "https" || request.nextUrl.protocol === "https:";

  const response = NextResponse.json({ ok: true, redirectTo: "/admin" });
  response.cookies.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return response;
}
