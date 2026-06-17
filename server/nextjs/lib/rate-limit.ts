import type { ModelPreference } from "./model-map";

export type MobileChatRequest = {
  chatId: string;
  messages: Array<{ role: string; content: string }>;
  selectedModel: ModelPreference | string;
  modelId: string;
  locale: "ar" | "en";
  userId?: string;
};

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
};

const buckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, limitPerMinute: number): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now >= bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + 60_000 });
    return { allowed: true, remaining: limitPerMinute - 1 };
  }

  if (bucket.count >= limitPerMinute) {
    return { allowed: false, remaining: 0 };
  }

  bucket.count += 1;
  return { allowed: true, remaining: limitPerMinute - bucket.count };
}

export function rateLimitKey(request: MobileChatRequest, ip: string, userId?: string) {
  return userId ?? ip ?? request.chatId;
}
