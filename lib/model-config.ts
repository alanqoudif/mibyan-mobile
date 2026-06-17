import type { LocalePreference, ModelPreference } from "@/lib/preferences";

/** Default Mibyan 4.1 provider preset — resolved server-side when preference is `default`. */
export const DEFAULT_MODEL_ID = "@preset/mibyan-41";

export const MESSAGE_CONTEXT_LIMIT = 20;

export function modelPreferenceToApiId(model: ModelPreference): string {
  switch (model) {
    case "fast":
      return "@preset/mibyan-41-fast";
    case "deep":
      return "@preset/mibyan-41-deep";
    default:
      return DEFAULT_MODEL_ID;
  }
}

export function trimMessageHistory<T>(messages: T[], limit = MESSAGE_CONTEXT_LIMIT): T[] {
  if (messages.length <= limit) return messages;
  return messages.slice(-limit);
}

export type MobileChatStreamPayload = {
  chatId: string;
  messages: Array<{ role: string; content: string }>;
  selectedModel: ModelPreference;
  modelId: string;
  locale: LocalePreference;
  userId?: string;
};
