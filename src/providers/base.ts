export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface StreamCallbacks {
  onToken: (token: string) => void;
  onDone: () => void;
  onError: (error: Error) => void;
}

export interface ChatResponse {
  content: string;
  tokensUsed: {
    input: number;
    output: number;
  };
}

export interface ProviderAdapter {
  sendMessage(
    messages: ChatMessage[],
    model: string,
    stream: boolean,
    callbacks?: StreamCallbacks
  ): Promise<ChatResponse>;

  validateKey(): Promise<{ valid: boolean; model?: string; error?: string }>;

  listModels?(): Promise<string[]>;
}

export interface ProviderConfig {
  id: string;
  name: string;
  baseURL: string | null;
  defaultModel: string | null;
  format: "openai" | "anthropic";
  envKey: string;
  authHeader: string;
  extraHeaders?: Record<string, string>;
}

export interface Participant {
  id: string;
  displayName: string;
  provider: ProviderConfig;
  model: string;
  apiKey: string;
  adapter: ProviderAdapter;
  color: string;
}
