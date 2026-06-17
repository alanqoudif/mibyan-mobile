type OpenRouterMessage = { role: string; content: string };

export async function streamOpenRouterCompletion({
  model,
  messages,
  onDelta,
}: {
  model: string;
  messages: OpenRouterMessage[];
  onDelta: (text: string) => void;
}) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL ?? "https://mibyanai.com",
      "X-Title": "Mibyan Mobile",
    },
    body: JSON.stringify({ model, messages, stream: true }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    console.error("[mobile/chat/stream] OpenRouter error", response.status, text.slice(0, 200));
    throw new Error(`provider_${response.status}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error("provider_no_body");

  const decoder = new TextDecoder();
  let buffer = "";
  let accumulated = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;

      try {
        const event = JSON.parse(payload) as {
          choices?: Array<{ delta?: { content?: string } }>;
        };
        const delta = event.choices?.[0]?.delta?.content;
        if (delta) {
          accumulated += delta;
          onDelta(delta);
        }
      } catch {
        // ignore malformed chunks
      }
    }
  }

  return accumulated;
}
