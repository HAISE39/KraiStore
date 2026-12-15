"use client";

import { useEffect } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { cn } from "@/lib/format";

export interface NoticeState {
  message: string;
  tone: "success" | "error";
}

interface ToastProps {
  notice: NoticeState | null;
  onClose: () => void;
}

export function Toast({ notice, onClose }: ToastProps) {
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(onClose, 4200);
    return () => window.clearTimeout(timer);
  }, [notice, onClose]);

  if (!notice) return null;
  const success = notice.tone === "success";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 z-[110] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 animate-fade-up sm:left-auto sm:right-6 sm:translate-x-0"
    >
      <div className="glass-bar flex items-start gap-3 rounded-2xl px-4 py-3.5 shadow-2xl">
        <span
          className={cn(
            "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border",
            success
              ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
              : "border-rose-400/25 bg-rose-500/10 text-rose-300",
          )}
        >
          {success ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
        </span>
        <p className="flex-1 pt-1 text-sm leading-snug text-white/85">{notice.message}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup notifikasi"
          className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white/40 transition hover:bg-white/[0.08] hover:text-white"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
