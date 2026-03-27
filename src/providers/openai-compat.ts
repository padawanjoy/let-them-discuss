import {
  ProviderAdapter,
  ChatMessage,
  ChatResponse,
  StreamCallbacks,
  ProviderConfig,
} from "./base.js";

export class OpenAICompatAdapter implements ProviderAdapter {
  private baseURL: string;
  private apiKey: string;
  private headers: Record<string, string>;

  constructor(config: ProviderConfig, apiKey: string) {
    this.baseURL = config.baseURL!;
    this.apiKey = apiKey;
    this.headers = {
      "Content-Type": "application/json",
      ...this.buildAuthHeaders(config, apiKey),
      ...(config.extraHeaders || {}),
    };
  }

  private buildAuthHeaders(
    config: ProviderConfig,
    apiKey: string
  ): Record<string, string> {
    const parts = config.authHeader.replace("{key}", apiKey).split(": ");
    return { [parts[0]]: parts.slice(1).join(": ") };
  }

  async validateKey(): Promise<{
    valid: boolean;
    model?: string;
    error?: string;
  }> {
    try {
      const res = await fetch(`${this.baseURL}/models`, {
        headers: this.headers,
      });
      if (res.ok) {
        return { valid: true };
      }
      const text = await res.text();
      return { valid: false, error: `HTTP ${res.status}: ${text.slice(0, 200)}` };
    } catch (e: any) {
      return { valid: false, error: e.message };
    }
  }

  async sendMessage(
    messages: ChatMessage[],
    model: string,
    stream: boolean,
    callbacks?: StreamCallbacks
  ): Promise<ChatResponse> {
    const body: any = {
      model,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      max_completion_tokens: 4096,
      stream,
    };

    const res = await fetch(`${this.baseURL}/chat/completions`, {
      method: "POST",
      headers: this.headers,
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`API error ${res.status}: ${text.slice(0, 300)}`);
    }

    if (stream && callbacks && res.body) {
      return this.handleStream(res, callbacks);
    }

    const json = await res.json();
    const choice = json.choices?.[0];
    return {
      content: choice?.message?.content || "",
      tokensUsed: {
        input: json.usage?.prompt_tokens || 0,
        output: json.usage?.completion_tokens || 0,
      },
    };
  }

  private async handleStream(
    res: Response,
    callbacks: StreamCallbacks
  ): Promise<ChatResponse> {
    let content = "";
    let inputTokens = 0;
    let outputTokens = 0;

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith("data: ")) continue;
          const data = trimmed.slice(6);
          if (data === "[DONE]") continue;

          try {
            const json = JSON.parse(data);
            const delta = json.choices?.[0]?.delta?.content;
            if (delta) {
              content += delta;
              callbacks.onToken(delta);
            }
            if (json.usage) {
              inputTokens = json.usage.prompt_tokens || 0;
              outputTokens = json.usage.completion_tokens || 0;
            }
          } catch {
            // skip malformed chunks
          }
        }
      }
    } catch (e: any) {
      callbacks.onError(e);
    }

    callbacks.onDone();
    return {
      content,
      tokensUsed: { input: inputTokens, output: outputTokens },
    };
  }
}
