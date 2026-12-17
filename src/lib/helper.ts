export type HelperRole = "user" | "assistant";

export interface HelperMessage {
  role: HelperRole;
  content: string;
}

export const HELPER_MAX_HISTORY = 10;
export const HELPER_MAX_MESSAGE_LENGTH = 2000;
export const HELPER_HISTORY_KEY = "krai-helper-chat-v1";
