"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Headset, LoaderCircle, MessageCircle, Send, Timer, Trash2, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/format";
import { HelperMessageText } from "@/components/site/HelperMessageText";
import {
  HELPER_COOLDOWN_KEY,
  HELPER_COOLDOWN_MS,
  HELPER_HISTORY_KEY,
  HELPER_MAX_HISTORY,
  HELPER_MAX_MESSAGE_LENGTH,
  HELPER_PROFILE,
  type HelperMessage,
} from "@/lib/helper";

const QUICK_QUESTIONS = [
  "Produk apa saja yang tersedia?",
  "Bagaimana cara memesan?",
  "Bagaimana cara redeem kode?",
];

interface ChatEntry extends HelperMessage {
  id: string;
}

function makeEntry(role: HelperMessage["role"], content: string): ChatEntry {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    role,
    content,
  };
}

function readHistory(): ChatEntry[] {
  try {
    const raw = window.localStorage.getItem(HELPER_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is ChatEntry =>
          Boolean(item) &&
          typeof (item as ChatEntry).content === "string" &&
          ((item as ChatEntry).role === "user" || (item as ChatEntry).role === "assistant") &&
          typeof (item as ChatEntry).id === "string",
      )
      .slice(-HELPER_MAX_HISTORY * 2);
  } catch {
    return [];
  }
}

export function CustomerHelper() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const hidden = pathname.startsWith("/admin");
  const remainingSeconds = Math.max(0, Math.ceil((cooldownUntil - now) / 1000));
  const coolingDown = remainingSeconds > 0;

  useEffect(() => {
    if (hidden) return;
    setEntries(readHistory());
    try {
      const saved = Number(window.localStorage.getItem(HELPER_COOLDOWN_KEY) ?? 0);
      if (Number.isFinite(saved) && saved > Date.now()) setCooldownUntil(saved);
    } catch {
      // Penyimpanan browser tidak tersedia; jeda tetap berjalan di memori.
    }
  }, [hidden]);

  useEffect(() => {
    if (!coolingDown) return;
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [coolingDown]);

  function startCooldown(ms: number) {
    const until = Date.now() + ms;
    setNow(Date.now());
    setCooldownUntil(until);
    try {
      window.localStorage.setItem(HELPER_COOLDOWN_KEY, String(until));
    } catch {
      // Penyimpanan browser tidak tersedia; jeda tetap berjalan di memori.
    }
  }

  useEffect(() => {
    if (hidden) return;
    try {
      window.localStorage.setItem(
        HELPER_HISTORY_KEY,
        JSON.stringify(entries.slice(-HELPER_MAX_HISTORY * 2)),
      );
    } catch {
      // Penyimpanan browser tidak tersedia; riwayat cukup di memori.
    }
  }, [entries, hidden]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 150);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const node = listRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [entries, sending, open]);

  if (hidden) return null;

  async function sendMessage(text: string) {
    const content = text.trim().slice(0, HELPER_MAX_MESSAGE_LENGTH);
    if (!content || sending || coolingDown) return;

    startCooldown(HELPER_COOLDOWN_MS);

    const userEntry = makeEntry("user", content);
    const nextEntries = [...entries, userEntry];
    setEntries(nextEntries);
    setInput("");
    setError(null);
    setSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          page: `${window.location.pathname}${window.location.search}`,
          messages: nextEntries.slice(-HELPER_MAX_HISTORY).map(({ role, content: body }) => ({
            role,
            content: body,
          })),
        }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { reply?: unknown; error?: unknown; retryAfter?: unknown }
        | null;
      if (!response.ok || typeof payload?.reply !== "string") {
        if (response.status === 429 && typeof payload?.retryAfter === "number" && payload.retryAfter > 0) {
          startCooldown(payload.retryAfter * 1000);
        }
        setError(
          typeof payload?.error === "string"
            ? payload.error
            : "Asisten toko gagal menjawab. Coba lagi beberapa saat.",
        );
        return;
      }
      setEntries((current) => [...current, makeEntry("assistant", payload.reply as string)]);
    } catch {
      setError("Asisten toko tidak dapat dihubungi. Periksa koneksi lalu coba lagi.");
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function clearChat() {
    setEntries([]);
    setError(null);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? `Tutup ${HELPER_PROFILE.name}` : `Buka ${HELPER_PROFILE.name}`}
        aria-expanded={open}
        className={cn(
          "fixed bottom-5 right-5 z-[60] flex h-14 items-center gap-2.5 rounded-full border border-white/15 bg-brand px-4 font-display text-sm font-semibold text-white shadow-glow transition-all hover:brightness-110 sm:bottom-7 sm:right-7",
          open && "pointer-events-none opacity-0",
        )}
      >
        <MessageCircle size={19} />
        <span className="hidden sm:inline">Bantuan</span>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={HELPER_PROFILE.name}
          className="fixed inset-x-3 bottom-3 z-[80] flex max-h-[78vh] flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0A0714] shadow-2xl sm:inset-x-auto sm:bottom-7 sm:right-7 sm:h-[560px] sm:max-h-[80vh] sm:w-[380px]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] bg-white/[0.03] px-4 py-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-brand/30 bg-brand/15 font-display text-sm font-bold text-brand">
                KK
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#0A0714] bg-emerald-400" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold text-white">{HELPER_PROFILE.name}</p>
                <p className="flex items-center gap-1.5 truncate text-[11px] text-white/45">
                  <Headset size={12} className="shrink-0 text-brand" />
                  {HELPER_PROFILE.role} · {HELPER_PROFILE.status}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {entries.length > 0 ? (
                <button
                  type="button"
                  onClick={clearChat}
                  aria-label="Hapus riwayat chat"
                  title="Hapus riwayat chat"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-white/45 transition hover:bg-white/[0.08] hover:text-white"
                >
                  <Trash2 size={15} />
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setOpen(false)}
                                  aria-label={`Tutup ${HELPER_PROFILE.name}`}
                className="flex h-9 w-9 items-center justify-center rounded-full text-white/60 transition hover:bg-white/[0.08] hover:text-white"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {entries.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
                <p className="text-sm leading-relaxed text-white/70">
                  {HELPER_PROFILE.greeting}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {QUICK_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => void sendMessage(question)}
                      disabled={sending || coolingDown}
                      className="rounded-full border border-brand/30 bg-brand/10 px-3 py-1.5 text-left text-[11px] text-white/75 transition hover:border-brand/60 hover:bg-brand/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {entries.map((entry) => (
              <div
                key={entry.id}
                className={cn(
                  "flex",
                  entry.role === "user" ? "justify-end" : "justify-start",
                )}
              >
                <div
                  className={cn(
                    "max-w-[85%] break-words rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                    entry.role === "user"
                      ? "whitespace-pre-wrap bg-brand text-white"
                      : "border border-white/[0.07] bg-white/[0.035] text-white/75",
                  )}
                >
                  {entry.role === "user" ? (
                    entry.content
                  ) : (
                    <HelperMessageText content={entry.content} />
                  )}
                </div>
              </div>
            ))}

            {sending ? (
              <div className="flex justify-start">
                <p className="flex items-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.035] px-3.5 py-2.5 text-xs text-white/45">
                  <LoaderCircle size={14} className="animate-spin" />
                  Sedang mengetik...
                </p>
              </div>
            ) : null}

            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-2xl border border-rose-400/25 bg-rose-500/[0.09] px-3.5 py-2.5 text-xs text-rose-100"
              >
                <TriangleAlert size={14} className="mt-0.5 shrink-0 text-rose-300" />
                <p className="leading-relaxed">{error}</p>
              </div>
            ) : null}
          </div>

          <div className="border-t border-white/[0.07] bg-white/[0.02] p-3">
            {coolingDown ? (
              <p className="mb-2 flex items-center justify-center gap-1.5 text-[11px] text-white/45">
                <Timer size={12} className="shrink-0 text-brand" />
                Bisa bertanya lagi dalam {remainingSeconds} detik
              </p>
            ) : null}
            <form onSubmit={handleSubmit} className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void sendMessage(input);
                }
              }}
              rows={1}
              maxLength={HELPER_MAX_MESSAGE_LENGTH}
              placeholder={coolingDown ? `Tunggu ${remainingSeconds} detik...` : "Tulis pertanyaan Anda..."}
              aria-label={`Pesan untuk ${HELPER_PROFILE.name}`}
              className="input-base max-h-28 min-h-[44px] flex-1 resize-none py-2.5 text-sm"
              disabled={sending || coolingDown}
            />
            <button
              type="submit"
              disabled={sending || coolingDown || !input.trim()}
              aria-label="Kirim pesan"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {sending ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Send size={16} />
              )}
            </button>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
