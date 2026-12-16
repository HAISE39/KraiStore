"use client";

import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { cn } from "@/lib/format";
import { fileToOptimizedDataUrl, uploadImageDataUrl } from "@/lib/images";

interface ImagePickerProps {
  value: string;
  onChange: (value: string) => void;
  aspect?: "video" | "square" | "logo";
  maxDimension?: number;
  maxLength?: number;
  emptyTitle?: string;
  emptyHint?: string;
  className?: string;
  onError?: (message: string) => void;
}

const aspectMap = {
  video: "aspect-[4/3]",
  square: "aspect-square",
  logo: "aspect-square",
};

export function ImagePicker({
  value,
  onChange,
  aspect = "video",
  maxDimension = 1400,
  maxLength = 650_000,
  emptyTitle = "Unggah gambar",
  emptyHint = "PNG, JPG, atau WebP. Maksimal 8 MB.",
  className,
  onError,
}: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function reportError(message: string) {
    setError(message);
    onError?.(message);
  }

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const dataUrl = await fileToOptimizedDataUrl(file, { maxDimension, maxLength });
      const url = await uploadImageDataUrl(dataUrl);
      onChange(url);
    } catch (caught) {
      reportError(caught instanceof Error ? caught.message : "Gagal memproses gambar.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className={className}>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void handleFile(event.dataTransfer.files?.[0]);
        }}
        className={cn(
          "relative overflow-hidden rounded-2xl border border-dashed transition-colors",
          dragging ? "border-brand bg-brand/10" : "border-white/15 bg-black/25",
          aspectMap[aspect],
        )}
      >
        {value ? (
          <>
            <img src={value} alt="Pratinjau gambar" className="h-full w-full object-cover" />
            <div className="absolute inset-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/80 via-black/10 to-transparent p-3">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-2 font-display text-[11px] font-semibold text-white backdrop-blur transition hover:border-brand/50 hover:bg-brand disabled:opacity-50"
              >
                {busy ? (
                  <LoaderCircle size={13} className="animate-spin" />
                ) : (
                  <RefreshCw size={13} />
                )}
                {busy ? "Memproses..." : "Ganti gambar"}
              </button>
              <button
                type="button"
                onClick={() => onChange("")}
                disabled={busy}
                aria-label="Hapus gambar"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/55 text-rose-200 backdrop-blur transition hover:border-rose-400/40 hover:bg-rose-500/30 disabled:opacity-50"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="flex h-full w-full flex-col items-center justify-center gap-2.5 px-4 text-center transition hover:bg-white/[0.025] disabled:opacity-60"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-brand/10 text-brand">
              {busy ? (
                <LoaderCircle size={19} className="animate-spin" />
              ) : dragging ? (
                <UploadCloud size={19} />
              ) : (
                <ImagePlus size={19} />
              )}
            </span>
            <span className="font-display text-sm font-semibold text-white">
              {busy ? "Memproses gambar..." : dragging ? "Lepaskan untuk mengunggah" : emptyTitle}
            </span>
            <span className="max-w-[260px] text-[11px] leading-relaxed text-white/40">
              {emptyHint}
            </span>
          </button>
        )}
        {busy && value ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <LoaderCircle size={24} className="animate-spin text-brand" />
          </div>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />

      {error ? <p className="mt-2 text-xs text-rose-300">{error}</p> : null}
    </div>
  );
}
