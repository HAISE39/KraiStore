const MAX_INPUT_BYTES = 8 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export interface CompressOptions {
  maxDimension?: number;
  quality?: number;
  maxLength?: number;
}

/**
 * Mengubah file gambar menjadi data URL WebP yang sudah diperkecil.
 * Gambar disimpan di localStorage pada tahap prototype, jadi ukurannya
 * harus dijaga agar tetap di bawah kuota penyimpanan browser.
 */
export async function fileToOptimizedDataUrl(
  file: File,
  options: CompressOptions = {},
): Promise<string> {
  const { maxDimension = 1400, quality = 0.82, maxLength = 700_000 } = options;

  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new Error("Format gambar harus JPG, PNG, atau WebP.");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("Ukuran file terlalu besar. Maksimal 8 MB per gambar.");
  }

  let bitmap: ImageBitmap | HTMLImageElement;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    bitmap = await loadImageElement(file);
  }

  const width = "naturalWidth" in bitmap ? bitmap.naturalWidth : bitmap.width;
  const height = "naturalHeight" in bitmap ? bitmap.naturalHeight : bitmap.height;

  if (!width || !height) {
    throw new Error("Gambar tidak dapat dibaca. Coba file lain.");
  }

  const scale = Math.min(1, maxDimension / Math.max(width, height));
  const targetWidth = Math.max(1, Math.round(width * scale));
  const targetHeight = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Browser tidak mendukung pemrosesan gambar.");

  context.fillStyle = "#0B0814";
  context.fillRect(0, 0, targetWidth, targetHeight);
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap as CanvasImageSource, 0, 0, targetWidth, targetHeight);
  if ("close" in bitmap && typeof bitmap.close === "function") bitmap.close();

  let attemptQuality = quality;
  let dataUrl = canvas.toDataURL("image/webp", attemptQuality);

  while (dataUrl.length > maxLength && attemptQuality > 0.45) {
    attemptQuality -= 0.12;
    dataUrl = canvas.toDataURL("image/webp", attemptQuality);
  }

  if (dataUrl.length > maxLength * 1.5) {
    throw new Error("Gambar terlalu detail. Coba gambar dengan ukuran lebih kecil.");
  }

  return dataUrl;
}

/**
 * Mengunggah gambar hasil kompres ke Supabase Storage melalui route admin.
 * Bila nilai sudah berupa URL, nilai itu dikembalikan apa adanya.
 */
export async function uploadImageDataUrl(dataUrl: string): Promise<string> {
  if (!dataUrl.startsWith("data:")) return dataUrl;

  const blob = await (await fetch(dataUrl)).blob();
  const form = new FormData();
  form.append("file", blob, `produk-${Date.now()}.webp`);

  const response = await fetch("/api/admin/upload", { method: "POST", body: form });
  const payload = (await response.json().catch(() => null)) as {
    url?: unknown;
    error?: unknown;
  } | null;
  const url = typeof payload?.url === "string" ? payload.url : null;

  if (!response.ok || !url) {
    throw new Error(
      typeof payload?.error === "string"
        ? payload.error
        : "Gagal mengunggah gambar ke server.",
    );
  }
  return url;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Gambar tidak dapat dibaca. Coba file lain."));
    };
    image.src = url;
  });
}
