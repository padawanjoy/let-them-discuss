import {
  ProviderAdapter,
  ChatMessage,
  ChatResponse,
  StreamCallbacks,
  ProviderConfig,
} from "./base.js";

export class AnthropicAdapter implements ProviderAdapter {
  private baseURL: string;
  private apiKey: string;
  private headers: Record<string, string>;

  constructor(config: ProviderConfig, apiKey: string) {
    this.baseURL = config.baseURL!;
    this.apiKey = apiKey;
    this.headers = {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    };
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
      // Some key types can't list models but can still chat — try a minimal call
      if (res.status === 403) {
        const chatRes = await fetch(`${this.baseURL}/messages`, {
          method: "POST",
          headers: this.headers,
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 1,
            messages: [{ role: "user", content: "hi" }],
          }),
        });
        if (chatRes.ok || chatRes.status === 200) {
          return { valid: true };
        }
      }
      const text = await res.text();
      return { valid: false, error: `HTTP ${res.status}: ${text.slice(0, 200)}` };
    } catch (e: any) {
      return { valid: false, error: e.message };
    }
  }

  private toAnthropicFormat(messages: ChatMessage[], model: string) {
    const systemMsg = messages.find((m) => m.role === "system");
    const chatMsgs = messages.filter((m) => m.role !== "system");

    return {
      model,
      max_tokens: 4096,
      system: systemMsg?.content || "",
      messages: chatMsgs.map((m) => ({
        role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
        content: m.content,
      })),
    };
  }

  async sendMessage(
    messages: ChatMessage[],
    model: string,
    stream: boolean,
    callbacks?: StreamCallbacks
  ): Promise<ChatResponse> {
    const body = {
      ...this.toAnthropicFormat(messages, model),
      stream,
    };

    const res = await fetch(`${this.baseURL}/messages`, {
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
    const textBlock = json.content?.find((b: any) => b.type === "text");
    return {
      content: textBlock?.text || "",
      tokensUsed: {
        input: json.usage?.input_tokens || 0,
        output: json.usage?.output_tokens || 0,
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
          if (!trimmed.startsWith("data: ")) continue;
          const data = trimmed.slice(6);

          try {
            const json = JSON.parse(data);
            if (json.type === "content_block_delta" && json.delta?.text) {
              content += json.delta.text;
              callbacks.onToken(json.delta.text);
            }
            if (json.type === "message_start" && json.message?.usage) {
              inputTokens = json.message.usage.input_tokens || 0;
            }
            if (json.type === "message_delta" && json.usage) {
              outputTokens = json.usage.output_tokens || 0;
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
