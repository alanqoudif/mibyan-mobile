import { fetch } from "expo/fetch";
import { createParser } from "eventsource-parser";

import type { MobileChatStreamPayload } from "@/lib/model-config";

const apiBase = process.env.EXPO_PUBLIC_API_BASE ?? "https://mibyanai.com";
const REQUEST_TIMEOUT_MS = 90_000;

export type ApiErrorCode = "rate_limit" | "network" | "timeout" | "auth" | "unknown";

export class ApiError extends Error {
  constructor(
    public code: ApiErrorCode,
    public status = 0,
  ) {
    super(code);
    this.name = "ApiError";
  }
}

export function devLog(...args: unknown[]) {
  if (__DEV__) {
    console.log("[Mibyan]", ...args);
  }
}

type AgentRunEvent = {
  type?: string;
  text?: string;
  finalText?: string;
  content?: string;
  message?: string;
  label?: string;
  delta?: string;
  choices?: Array<{
    delta?: { content?: string };
    message?: { content?: string };
  }>;
  error?: { message?: string; code?: string };
};

function combineAbortSignals(signals: AbortSignal[]): AbortSignal {
  if (signals.length === 1) return signals[0]!;
  const controller = new AbortController();
  const onAbort = () => controller.abort();
  for (const signal of signals) {
    if (signal.aborted) {
      controller.abort();
      break;
    }
    signal.addEventListener("abort", onAbort, { once: true });
  }
  return controller.signal;
}

async function fetchWithTimeout(
  input: string,
  init: RequestInit & { signal?: AbortSignal },
  timeoutMs: number,
): Promise<Response> {
  const timeoutController = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    timeoutController.abort();
  }, timeoutMs);

  const signals = [timeoutController.signal];
  if (init.signal) signals.push(init.signal);

  try {
    devLog("API request", input);
    return await fetch(input, {
      method: init.method,
      headers: init.headers,
      body: init.body ?? undefined,
      signal: combineAbortSignals(signals),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      if (timedOut) throw new ApiError("timeout");
      throw error;
    }
    devLog("API network error", error);
    throw new ApiError("network");
  } finally {
    clearTimeout(timer);
  }
}

async function parseHttpError(response: Response): Promise<ApiError> {
  if (response.status === 401 || response.status === 403) {
    return new ApiError("auth", response.status);
  }
  if (response.status === 429) {
    return new ApiError("rate_limit", response.status);
  }

  devLog("API HTTP error", response.status);
  return new ApiError("unknown", response.status);
}

function statusLabelFromAgentEvent(event: AgentRunEvent): string | null {
  switch (event.type) {
    case "kernel_understood":
      return "يفهم طلبك...";
    case "kernel_planning":
      return "يخطّط...";
    case "kernel_reviewing":
      return "يراجع المخرجات...";
    case "kernel_improving":
      return "يحسّن الرد...";
    case "kernel_step":
      return typeof event.label === "string" && event.label.trim() ? event.label.trim() : "ينفّذ المهمة...";
    case "thinking":
      return typeof event.text === "string" && event.text.trim() ? event.text.trim() : "يفكّر...";
    case "phase":
      return typeof event.label === "string" && event.label.trim() ? event.label.trim() : null;
    case "progress":
      return typeof event.label === "string" && event.label.trim() ? event.label.trim() : null;
    case "tool_call":
      return "يستخدم أداة...";
    case "team_synthesis_start":
      return "يلمّ الرد النهائي...";
    default:
      return null;
  }
}

function isFullAssistantTextEvent(event: AgentRunEvent) {
  return event.type === "assistant_text" || event.type === "done" || event.type === "team_done";
}

function extractAssistantText(event: AgentRunEvent | string) {
  if (typeof event === "string") {
    const trimmed = event.trim();
    return trimmed && trimmed !== "[DONE]" ? trimmed : null;
  }

  if (event.type === "team_done" && typeof event.finalText === "string" && event.finalText.trim()) {
    return event.finalText;
  }
  if (typeof event.text === "string" && event.text.trim()) {
    return event.text;
  }
  if (typeof event.content === "string" && event.content.trim()) {
    return event.content;
  }
  if (typeof event.delta === "string" && event.delta.trim()) {
    return event.delta;
  }
  if (typeof event.message === "string" && event.message.trim() && event.type !== "error") {
    return event.message;
  }

  const choiceContent = event.choices?.[0]?.delta?.content ?? event.choices?.[0]?.message?.content;
  if (typeof choiceContent === "string" && choiceContent.trim()) {
    return choiceContent;
  }

  return null;
}

function mergeAssistantText(current: string, next: string) {
  if (!current) return next;
  if (!next || next === current) return current;
  if (next.startsWith(current)) return next;
  if (current.endsWith(next)) return current;
  return `${current}${next}`;
}

function handleStreamEvent(
  raw: string,
  eventName: string | undefined,
  onText: (text: string) => void,
  onStatus: ((label: string) => void) | undefined,
  accumulated: { text: string },
): { error?: ApiError } {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "[DONE]") {
    return {};
  }

  let event: AgentRunEvent | string = raw;
  try {
    event = JSON.parse(trimmed) as AgentRunEvent;
  } catch {
    // Plain text chunks are allowed.
  }

  if (eventName === "error" || (typeof event === "object" && event?.type === "error")) {
    if (typeof event === "object" && event.error?.code === "rate_limit") {
      return { error: new ApiError("rate_limit", 429) };
    }
    return { error: new ApiError("unknown") };
  }

  if (typeof event === "object") {
    const status = statusLabelFromAgentEvent(event);
    if (status) onStatus?.(status);
  }

  const text = extractAssistantText(event);
  if (text) {
    if (typeof event === "object" && isFullAssistantTextEvent(event)) {
      accumulated.text = text;
    } else {
      accumulated.text = mergeAssistantText(accumulated.text, text);
    }
    onText(accumulated.text);
  }

  return {};
}

async function consumeChatStream(
  response: Response,
  onText: (text: string) => void,
  onStatus?: (label: string) => void,
) {
  const accumulated = { text: "" };
  let streamError: ApiError | undefined;

  const parser = createParser({
    onEvent: (event) => {
      const result = handleStreamEvent(event.data, event.event, onText, onStatus, accumulated);
      if (result.error) streamError = result.error;
    },
  });

  const body = response.body as ReadableStream<Uint8Array> | null;
  if (!body?.getReader) {
    const fallback = await response.text();
    parser.feed(fallback);
    parser.reset({ consume: true });
    if (streamError) throw streamError;
    return accumulated.text;
  }

  const reader = body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    parser.feed(decoder.decode(value, { stream: true }));
  }

  parser.reset({ consume: true });
  if (streamError) throw streamError;
  return accumulated.text;
}

export async function streamMobileChat({
  payload,
  token,
  onText,
  onStatus,
  signal,
}: {
  payload: MobileChatStreamPayload;
  token?: string;
  onText: (text: string) => void;
  onStatus?: (label: string) => void;
  signal?: AbortSignal;
}) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "text/event-stream",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetchWithTimeout(
    `${apiBase}/api/mobile/chat/stream`,
    {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal,
    },
    REQUEST_TIMEOUT_MS,
  );

  if (!response.ok) {
    throw await parseHttpError(response);
  }

  const assistantText = await consumeChatStream(response, onText, onStatus);
  if (!assistantText.trim()) {
    throw new ApiError("unknown");
  }

  devLog("Stream complete", payload.chatId, assistantText.length);
  return assistantText;
}
