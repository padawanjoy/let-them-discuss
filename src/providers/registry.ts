import { ProviderConfig } from "./base.js";

export interface ModelOption {
  id: string;
  label: string;
}

export interface ProviderEntry {
  config: ProviderConfig;
  menuLabel: string;
  models: ModelOption[];
}

export const PROVIDERS: ProviderEntry[] = [
  // ── OpenAI ──────────────────────────────────────────
  {
    config: {
      id: "openai",
      name: "OpenAI",
      baseURL: "https://api.openai.com/v1",
      defaultModel: "gpt-5.4",
      format: "openai",
      envKey: "LTD_OPENAI_KEY",
      authHeader: "Authorization: Bearer {key}",
    },
    menuLabel: "OpenAI",
    models: [
      // GPT-5 series
      { id: "gpt-5.4", label: "GPT-5.4 (latest flagship)" },
      { id: "gpt-5.4-mini", label: "GPT-5.4 Mini" },
      { id: "gpt-5.4-nano", label: "GPT-5.4 Nano (fastest)" },
      { id: "gpt-5.2", label: "GPT-5.2" },
      { id: "gpt-5", label: "GPT-5" },
      // o-series reasoning
      { id: "o3", label: "o3 (reasoning)" },
      { id: "o3-pro", label: "o3-pro (max reasoning)" },
      { id: "o3-mini", label: "o3-mini (reasoning, fast)" },
      { id: "o4-mini", label: "o4-mini (reasoning, efficient)" },
      // GPT-4.1 series
      { id: "gpt-4.1", label: "GPT-4.1" },
      { id: "gpt-4.1-mini", label: "GPT-4.1 Mini" },
      { id: "gpt-4.1-nano", label: "GPT-4.1 Nano" },
      // Legacy
      { id: "gpt-4o", label: "GPT-4o (legacy)" },
      { id: "gpt-4o-mini", label: "GPT-4o Mini (legacy)" },
    ],
  },

  // ── Anthropic ───────────────────────────────────────
  {
    config: {
      id: "anthropic",
      name: "Anthropic",
      baseURL: "https://api.anthropic.com/v1",
      defaultModel: "claude-sonnet-4-6",
      format: "anthropic",
      envKey: "LTD_ANTHROPIC_KEY",
      authHeader: "x-api-key: {key}",
      extraHeaders: { "anthropic-version": "2023-06-01" },
    },
    menuLabel: "Anthropic (Claude)",
    models: [
      // Current generation (4.6)
      { id: "claude-opus-4-6", label: "Claude Opus 4.6 (most capable)" },
      { id: "claude-sonnet-4-6", label: "Claude Sonnet 4.6 (balanced)" },
      { id: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5 (fastest)" },
      // Legacy
      { id: "claude-sonnet-4-5", label: "Claude Sonnet 4.5 (legacy)" },
      { id: "claude-opus-4-5", label: "Claude Opus 4.5 (legacy)" },
      { id: "claude-sonnet-4-20250514", label: "Claude Sonnet 4 (legacy)" },
      { id: "claude-opus-4-20250514", label: "Claude Opus 4 (legacy)" },
    ],
  },

  // ── Google ──────────────────────────────────────────
  {
    config: {
      id: "google",
      name: "Google",
      baseURL: "https://generativelanguage.googleapis.com/v1beta/openai",
      defaultModel: "gemini-2.5-flash",
      format: "openai",
      envKey: "LTD_GOOGLE_KEY",
      authHeader: "Authorization: Bearer {key}",
    },
    menuLabel: "Google (Gemini)",
    models: [
      // Gemini 3.1 series (latest)
      { id: "gemini-3.1-pro-preview", label: "Gemini 3.1 Pro (latest, preview)" },
      { id: "gemini-3.1-flash-lite-preview", label: "Gemini 3.1 Flash Lite (preview)" },
      // Gemini 3 series
      { id: "gemini-3-flash-preview", label: "Gemini 3 Flash (preview)" },
      // Gemini 2.5 series (stable)
      { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro (stable)" },
      { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash (stable, fast)" },
      { id: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash Lite (budget)" },
    ],
  },

  // ── xAI ─────────────────────────────────────────────
  {
    config: {
      id: "xai",
      name: "xAI",
      baseURL: "https://api.x.ai/v1",
      defaultModel: "grok-4-1-fast-non-reasoning",
      format: "openai",
      envKey: "LTD_XAI_KEY",
      authHeader: "Authorization: Bearer {key}",
    },
    menuLabel: "xAI (Grok)",
    models: [
      { id: "grok-4.20-0309-reasoning", label: "Grok 4.20 Reasoning (flagship)" },
      { id: "grok-4.20-0309-non-reasoning", label: "Grok 4.20 Non-Reasoning" },
      { id: "grok-4-1-fast-reasoning", label: "Grok 4.1 Fast Reasoning" },
      { id: "grok-4-1-fast-non-reasoning", label: "Grok 4.1 Fast" },
    ],
  },

  // ── Mistral ─────────────────────────────────────────
  {
    config: {
      id: "mistral",
      name: "Mistral",
      baseURL: "https://api.mistral.ai/v1",
      defaultModel: "mistral-large-2512",
      format: "openai",
      envKey: "LTD_MISTRAL_KEY",
      authHeader: "Authorization: Bearer {key}",
    },
    menuLabel: "Mistral",
    models: [
      { id: "mistral-large-2512", label: "Mistral Large 3 (flagship, 41B)" },
      { id: "mistral-medium-2508", label: "Mistral Medium 3.1 (multimodal)" },
      { id: "mistral-small-2603", label: "Mistral Small 4 (reasoning+coding)" },
      { id: "mistral-small-2506", label: "Mistral Small 3.2" },
      { id: "magistral-medium-2509", label: "Magistral Medium 1.2 (reasoning)" },
      { id: "magistral-small-2509", label: "Magistral Small 1.2 (reasoning)" },
      { id: "devstral-2-2512", label: "Devstral 2 (code agents)" },
      { id: "codestral-2508", label: "Codestral (code completion)" },
    ],
  },

  // ── Cohere ──────────────────────────────────────────
  {
    config: {
      id: "cohere",
      name: "Cohere",
      baseURL: "https://api.cohere.com/compatibility/v1",
      defaultModel: "command-a-03-2025",
      format: "openai",
      envKey: "LTD_COHERE_KEY",
      authHeader: "Authorization: Bearer {key}",
    },
    menuLabel: "Cohere (Command)",
    models: [
      { id: "command-a-03-2025", label: "Command A (most performant)" },
      { id: "command-a-reasoning-08-2025", label: "Command A Reasoning" },
      { id: "command-a-vision-07-2025", label: "Command A Vision" },
      { id: "command-r7b-12-2024", label: "Command R7B (compact)" },
      { id: "command-r-plus-08-2024", label: "Command R+ (legacy)" },
      { id: "command-r-08-2024", label: "Command R (legacy)" },
    ],
  },

  // ── Perplexity ──────────────────────────────────────
  {
    config: {
      id: "perplexity",
      name: "Perplexity",
      baseURL: "https://api.perplexity.ai",
      defaultModel: "sonar-pro",
      format: "openai",
      envKey: "LTD_PERPLEXITY_KEY",
      authHeader: "Authorization: Bearer {key}",
    },
    menuLabel: "Perplexity",
    models: [
      { id: "sonar-pro", label: "Sonar Pro (advanced search)" },
      { id: "sonar", label: "Sonar (fast search)" },
      { id: "sonar-reasoning-pro", label: "Sonar Reasoning Pro (CoT)" },
      { id: "sonar-deep-research", label: "Sonar Deep Research (reports)" },
    ],
  },

  // ── DeepSeek ────────────────────────────────────────
  {
    config: {
      id: "deepseek",
      name: "DeepSeek",
      baseURL: "https://api.deepseek.com/v1",
      defaultModel: "deepseek-chat",
      format: "openai",
      envKey: "LTD_DEEPSEEK_KEY",
      authHeader: "Authorization: Bearer {key}",
    },
    menuLabel: "DeepSeek",
    models: [
      { id: "deepseek-chat", label: "DeepSeek V3.2 (chat)" },
      { id: "deepseek-reasoner", label: "DeepSeek V3.2 (reasoning)" },
    ],
  },

  // ── Groq ────────────────────────────────────────────
  {
    config: {
      id: "groq",
      name: "Groq",
      baseURL: "https://api.groq.com/openai/v1",
      defaultModel: "llama-3.3-70b-versatile",
      format: "openai",
      envKey: "LTD_GROQ_KEY",
      authHeader: "Authorization: Bearer {key}",
    },
    menuLabel: "Groq (fast inference)",
    models: [
      // Production
      { id: "openai/gpt-oss-120b", label: "GPT-OSS 120B" },
      { id: "openai/gpt-oss-20b", label: "GPT-OSS 20B (fast)" },
      { id: "llama-3.3-70b-versatile", label: "Llama 3.3 70B" },
      { id: "llama-3.1-8b-instant", label: "Llama 3.1 8B (instant)" },
      // Preview
      { id: "meta-llama/llama-4-scout-17b-16e-instruct", label: "Llama 4 Scout 17B (preview)" },
      { id: "qwen/qwen3-32b", label: "Qwen3 32B (preview)" },
    ],
  },

  // ── Together AI ─────────────────────────────────────
  {
    config: {
      id: "together",
      name: "Together AI",
      baseURL: "https://api.together.xyz/v1",
      defaultModel: "meta-llama/Llama-3.3-70B-Instruct-Turbo",
      format: "openai",
      envKey: "LTD_TOGETHER_KEY",
      authHeader: "Authorization: Bearer {key}",
    },
    menuLabel: "Together AI",
    models: [
      { id: "meta-llama/Llama-3.3-70B-Instruct-Turbo", label: "Llama 3.3 70B Turbo" },
      { id: "meta-llama/Meta-Llama-3.1-405B-Instruct-Turbo", label: "Llama 3.1 405B Turbo" },
      { id: "Qwen/Qwen2.5-72B-Instruct-Turbo", label: "Qwen 2.5 72B Turbo" },
      { id: "deepseek-ai/DeepSeek-V3", label: "DeepSeek V3" },
      { id: "deepseek-ai/DeepSeek-R1", label: "DeepSeek R1" },
      { id: "mistralai/Mixtral-8x22B-Instruct-v0.1", label: "Mixtral 8x22B" },
    ],
  },

  // ── OpenRouter ──────────────────────────────────────
  {
    config: {
      id: "openrouter",
      name: "OpenRouter",
      baseURL: "https://openrouter.ai/api/v1",
      defaultModel: "openai/gpt-5.4",
      format: "openai",
      envKey: "LTD_OPENROUTER_KEY",
      authHeader: "Authorization: Bearer {key}",
    },
    menuLabel: "OpenRouter (access 100+ models)",
    models: [
      { id: "openai/gpt-5.4", label: "OpenAI GPT-5.4" },
      { id: "anthropic/claude-opus-4.6", label: "Anthropic Claude Opus 4.6" },
      { id: "anthropic/claude-sonnet-4.6", label: "Anthropic Claude Sonnet 4.6" },
      { id: "google/gemini-2.5-pro", label: "Google Gemini 2.5 Pro" },
      { id: "meta-llama/llama-3.3-70b-instruct", label: "Meta Llama 3.3 70B" },
      { id: "deepseek/deepseek-chat", label: "DeepSeek V3.2" },
      { id: "deepseek/deepseek-r1", label: "DeepSeek R1" },
      { id: "mistralai/mistral-large", label: "Mistral Large 3" },
    ],
  },

  // ── Custom ──────────────────────────────────────────
  {
    config: {
      id: "custom",
      name: "Custom OpenAI-compatible endpoint",
      baseURL: null,
      defaultModel: null,
      format: "openai",
      envKey: "",
      authHeader: "Authorization: Bearer {key}",
    },
    menuLabel: "Custom OpenAI-compatible endpoint",
    models: [],
  },
];
