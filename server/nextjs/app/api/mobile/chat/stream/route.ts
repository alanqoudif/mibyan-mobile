import { verifyBearerToken } from "@/lib/auth";
import { resolveModelId } from "@/lib/model-map";
import { streamOpenRouterCompletion } from "@/lib/openrouter";
import { checkRateLimit, rateLimitKey, type MobileChatRequest } from "@/lib/rate-limit";

export const runtime = "nodejs";

const encoder = new TextEncoder();

function sse(data: string, event?: string) {
  const prefix = event ? `event: ${event}\n` : "";
  return encoder.encode(`${prefix}data: ${data}\n\n`);
}

function jsonError(status: number, code: string) {
  return new Response(JSON.stringify({ error: code }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(request: Request) {
  let body: MobileChatRequest;
  try {
    body = (await request.json()) as MobileChatRequest;
  } catch {
    return jsonError(400, "invalid_body");
  }

  if (!body.chatId || !Array.isArray(body.messages) || body.messages.length === 0) {
    return jsonError(400, "invalid_body");
  }

  const auth = await verifyBearerToken(request.headers.get("authorization"));
  if (auth.error) {
    return jsonError(401, "auth");
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const limit = Number(process.env.MOBILE_CHAT_RATE_LIMIT_PER_MINUTE ?? 20);
  const key = rateLimitKey(body, ip, auth.userId ?? body.userId);
  const rate = checkRateLimit(key, limit);

  if (!rate.allowed) {
    return jsonError(429, "rate_limit");
  }

  const model = resolveModelId(body.selectedModel, body.modelId);
  const messages = body.messages.slice(-20).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const stream = new ReadableStream({
    async start(controller) {
      try {
        await streamOpenRouterCompletion({
          model,
          messages,
          onDelta: (delta) => {
            controller.enqueue(sse(JSON.stringify({ choices: [{ delta: { content: delta } }] })));
          },
        });
        controller.enqueue(sse("[DONE]"));
        controller.close();
      } catch (error) {
        console.error("[mobile/chat/stream]", error);
        controller.enqueue(sse(JSON.stringify({ type: "error", error: { code: "provider" } }), "error"));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
