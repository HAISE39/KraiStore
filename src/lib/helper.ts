export type HelperRole = "user" | "assistant";

export interface HelperMessage {
  role: HelperRole;
  content: string;
}

export const HELPER_MAX_HISTORY = 10;
export const HELPER_MAX_MESSAGE_LENGTH = 2000;
export const HELPER_HISTORY_KEY = "krai-helper-chat-v1";
export const HELPER_COOLDOWN_MS = 30_000;
export const HELPER_COOLDOWN_KEY = "krai-helper-cooldown-v1";

export const HELPER_PROFILE = {
  name: "Kak Krai",
  role: "Asisten Toko KraiStore",
  status: "Online",
  greeting:
    "Halo! Saya Kak Krai, asisten toko KraiStore. Tanyakan produk, harga, cara pesan, atau cara redeem kode.",
} as const;
