import { ApiError, devLog, streamMobileChat } from "@/lib/api";
import {
  DEFAULT_MODEL_ID,
  modelPreferenceToApiId,
  trimMessageHistory,
  type MobileChatStreamPayload,
} from "@/lib/model-config";
import type { LocalePreference, ModelPreference } from "@/lib/preferences";
import type { PublicChatMessage } from "@/types/models";

export type AIStreamCallbacks = {
  onText: (text: string) => void;
  onStatus?: (label: string) => void;
};

export type StreamMessageInput = {
  messages: PublicChatMessage[];
  conversationId?: string;
  token?: string;
  userId?: string;
  locale?: LocalePreference;
  selectedModel?: ModelPreference;
  signal?: AbortSignal;
} & AIStreamCallbacks;

export type SendMessageInput = StreamMessageInput;

let activeAbortController: AbortController | null = null;

export function stopGeneration() {
  activeAbortController?.abort();
  activeAbortController = null;
}

function getAiMode(): "mock" | "auto" {
  const configured = process.env.EXPO_PUBLIC_AI_MODE?.toLowerCase();
  if (configured === "mock") return "mock";
  return "auto";
}

function shouldUseMock() {
  return getAiMode() === "mock";
}

function shouldFallbackToMock(error: unknown) {
  return __DEV__ && error instanceof ApiError && error.code !== "auth";
}

async function mockStreamMessage({
  messages,
  locale = "ar",
  onText,
  onStatus,
  signal,
}: StreamMessageInput): Promise<string> {
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const prompt = lastUser?.content?.trim() ?? "";

  onStatus?.(locale === "ar" ? "يفكّر..." : "Thinking...");
  devLog("Mock stream", { locale, messageCount: messages.length });

  await delay(700, signal);

  const reply =
    locale === "ar"
      ? `هذا رد تجريبي من مبيان.\n\nسؤالك: «${prompt || "..."}»\n\nفي وضع التطوير، اربط الخادم عبر EXPO_PUBLIC_API_BASE أو استخدم EXPO_PUBLIC_AI_MODE=mock للاختبار.`
      : `This is a demo reply from Mibyan.\n\nYour question: "${prompt || "..."}"\n\nIn development, connect the server via EXPO_PUBLIC_API_BASE or use EXPO_PUBLIC_AI_MODE=mock for testing.`;

  const words = reply.split(/(\s+)/);
  let accumulated = "";

  for (const chunk of words) {
    throwIfAborted(signal);
    accumulated += chunk;
    onText(accumulated);
    await delay(28, signal);
  }

  return accumulated;
}

function buildPayload(input: StreamMessageInput): MobileChatStreamPayload {
  const selectedModel = input.selectedModel ?? "default";
  const modelId = modelPreferenceToApiId(selectedModel);

  return {
    chatId: input.conversationId ?? "new",
    messages: trimMessageHistory(
      input.messages.map((m) => ({ role: m.role, content: m.content })),
    ),
    selectedModel,
    modelId: modelId || DEFAULT_MODEL_ID,
    locale: input.locale ?? "ar",
    userId: input.userId,
  };
}

async function streamWithBackend(input: StreamMessageInput): Promise<string> {
  const payload = buildPayload(input);
  devLog("Backend stream", {
    chatId: payload.chatId,
    model: payload.selectedModel,
    messageCount: payload.messages.length,
    hasToken: Boolean(input.token),
  });

  return streamMobileChat({
    payload,
    token: input.token,
    onText: input.onText,
    onStatus: input.onStatus,
    signal: input.signal,
  });
}

export async function streamMessage(input: StreamMessageInput): Promise<string> {
  const controller = new AbortController();
  activeAbortController = controller;

  const signal = input.signal ?? controller.signal;
  const linkedAbort = () => controller.abort();
  input.signal?.addEventListener("abort", linkedAbort, { once: true });

  try {
    if (shouldUseMock()) {
      return await mockStreamMessage({ ...input, signal });
    }

    try {
      return await streamWithBackend({ ...input, signal });
    } catch (error) {
      if (shouldFallbackToMock(error)) {
        devLog("Backend unavailable in dev, falling back to mock", error);
        return await mockStreamMessage({ ...input, signal });
      }
      throw error;
    }
  } finally {
    input.signal?.removeEventListener("abort", linkedAbort);
    if (activeAbortController === controller) {
      activeAbortController = null;
    }
  }
}

export async function sendMessage(input: SendMessageInput): Promise<string> {
  return streamMessage(input);
}

export type RegenerateMessageInput = {
  messages: PublicChatMessage[];
} & Omit<StreamMessageInput, "messages">;

export function buildRegenerateHistory(messages: PublicChatMessage[]): PublicChatMessage[] {
  const history = [...messages];
  while (history.length > 0 && history[history.length - 1]?.role === "assistant") {
    history.pop();
  }
  return history;
}

export async function regenerateMessage(input: RegenerateMessageInput): Promise<string> {
  const history = buildRegenerateHistory(input.messages);
  return streamMessage({ ...input, messages: history });
}

function delay(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(createAbortError());
      return;
    }

    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);

    const onAbort = () => {
      clearTimeout(timer);
      reject(createAbortError());
    };

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) throw createAbortError();
}

function createAbortError() {
  const error = new Error("Aborted");
  error.name = "AbortError";
  return error;
}

export function isAbortError(error: unknown) {
  return error instanceof Error && error.name === "AbortError";
}

export function toUserFacingError(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    return fallback;
  }
  return fallback;
}

export function getApiErrorCode(error: unknown): import("@/lib/api").ApiErrorCode | null {
  if (error instanceof ApiError) return error.code;
  return null;
}
