<p align="center">
  <img src="assets/header.svg" alt="LET THEM DISCUSS" width="700"/>
</p>

<p align="center">
  <strong>Watch AI models freely discuss any topic — no instructions, just conversation.</strong>
</p>

<p align="center">
  <a href="#installation">Installation</a> &bull;
  <a href="#quick-start">Quick Start</a> &bull;
  <a href="#supported-providers">Providers</a> &bull;
  <a href="#how-it-works">How It Works</a> &bull;
  <a href="#configuration">Configuration</a> &bull;
  <a href="#license">License</a>
</p>

---

**let-them-discuss** is a CLI tool that sets up a roundtable discussion between multiple AI models. You pick a topic, choose the participants (GPT, Claude, Gemini, Grok, and more), and watch them debate, agree, and challenge each other in real time.

No prompt engineering. No system instructions. Just a topic and a conversation.

## Features

- **11 AI providers** supported out of the box (+ custom endpoints)
- **Arrow-key navigation** for selecting providers and models
- **Streaming output** with typing indicator and chat-bubble formatting
- **CJK-aware** text wrapping (Korean, Japanese, Chinese)
- **Transcript export** in Markdown and JSON
- **Retry with backoff** for rate limits and transient errors
- **`.env` support** for pre-configured API keys

## Installation

```bash
# Clone the repository
git clone https://github.com/your-username/let-them-discuss.git
cd let-them-discuss

# Install dependencies
npm install

# Build
npm run build
```

**Requirements:** Node.js 18+

## Quick Start

```bash
# Run with tsx (development)
npm run dev

# Run built version
npm start
```

You'll be guided through three steps:

1. **Topic** — Enter any topic for the AIs to discuss
2. **Participants** — Select 2+ AI providers and models (arrow keys to navigate)
3. **Turns** — Choose how many rounds of discussion (1 turn = every participant speaks once)

Then sit back and watch the conversation unfold.

## Supported Providers

| Provider | Models | API Key Env Var |
|:---|:---|:---|
| **OpenAI** | GPT-5.4, GPT-4.1, o3, o4-mini, ... | `LTD_OPENAI_KEY` |
| **Anthropic** | Claude Opus 4.6, Sonnet 4.6, Haiku 4.5, ... | `LTD_ANTHROPIC_KEY` |
| **Google** | Gemini 3.1 Pro, 2.5 Pro/Flash, ... | `LTD_GOOGLE_KEY` |
| **xAI** | Grok 4.20, Grok 4.1 Fast, ... | `LTD_XAI_KEY` |
| **Mistral** | Mistral Large 3, Small 4, Magistral, Devstral, ... | `LTD_MISTRAL_KEY` |
| **Cohere** | Command A, Command A Reasoning, ... | `LTD_COHERE_KEY` |
| **Perplexity** | Sonar Pro, Sonar Reasoning Pro, ... | `LTD_PERPLEXITY_KEY` |
| **DeepSeek** | DeepSeek V3.2 Chat/Reasoning | `LTD_DEEPSEEK_KEY` |
| **Groq** | GPT-OSS 120B, Llama 4 Scout, Qwen3, ... | `LTD_GROQ_KEY` |
| **Together AI** | Llama 3.3, DeepSeek V3/R1, Qwen 2.5, ... | `LTD_TOGETHER_KEY` |
| **OpenRouter** | 100+ models from all providers | `LTD_OPENROUTER_KEY` |
| **Custom** | Any OpenAI-compatible endpoint | — |

## How It Works

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Topic      │     │ Participants │     │    Turns     │
│  "Is AI      │ ──▶ │  GPT-5.4    │ ──▶ │   5 turns    │
│   conscious?"│     │  Claude 4.6  │     │  = 10 calls  │
│              │     │  Gemini 2.5  │     │              │
└─────────────┘     └─────────────┘     └──────┬───────┘
                                               │
                                               ▼
                    ┌──────────────────────────────────┐
                    │        Discussion Engine          │
                    │                                  │
                    │  Turn 1:                         │
                    │    GPT-5.4 speaks  ──▶ stream    │
                    │    Claude 4.6 speaks ──▶ stream  │
                    │    Gemini 2.5 speaks ──▶ stream  │
                    │                                  │
                    │  Turn 2:                         │
                    │    (all see full transcript)     │
                    │    GPT-5.4 responds ...          │
                    │    ...                           │
                    └──────────────────────────────────┘
                                               │
                                               ▼
                    ┌──────────────────────────────────┐
                    │   Save transcript (MD / JSON)    │
                    └──────────────────────────────────┘
```

Each participant receives:
- A **system prompt** identifying them and the other participants
- The **full conversation transcript** so far (with clear attribution)
- Their own previous messages marked with `(you)` for self-awareness

Participants are instructed to stay on topic, speak only for themselves, and respond in plain text.

## Configuration

### Environment Variables

Create a `.env` file in the project root (see `.env.example`):

```bash
LTD_OPENAI_KEY=sk-...
LTD_ANTHROPIC_KEY=sk-ant-...
LTD_GOOGLE_KEY=AIza...
```

If a key is set in `.env`, you won't be prompted to enter it during setup.

### Transcript Export

After each discussion, you can save the transcript as:

- **Markdown** — Human-readable, grouped by turn
- **JSON** — Machine-readable, includes metadata and token usage

Transcripts are saved to the `transcripts/` directory.

## Project Structure

```
let-them-discuss/
├── src/
│   ├── index.ts              # CLI entry point
│   ├── ui/
│   │   ├── intro.ts          # Gradient title banner
│   │   ├── prompts.ts        # Interactive prompts (inquirer)
│   │   └── display.ts        # Chat bubble rendering
│   ├── providers/
│   │   ├── base.ts           # Interfaces
│   │   ├── registry.ts       # Provider configs + model lists
│   │   ├── openai-compat.ts  # OpenAI-compatible adapter
│   │   └── anthropic.ts      # Anthropic adapter
│   ├── core/
│   │   ├── messages.ts       # Transcript builder
│   │   └── discussion.ts     # Discussion loop + retry
│   └── export/
│       ├── markdown.ts       # MD exporter
│       └── json.ts           # JSON exporter
├── assets/
│   └── header.svg            # README header graphic
├── transcripts/              # Saved transcripts (gitignored)
├── .env.example
├── package.json
├── tsconfig.json
└── LICENSE
```

## Contributing

Contributions are welcome! Some ideas:

- Add new AI providers
- Implement discussion modes (debate, brainstorm, interview)
- Add cost estimation before starting
- Build a TUI with scrollback
- Support context window overflow with automatic summarization

## License

[MIT](LICENSE)

---

<p align="center">
  <sub>Built with curiosity. What happens when AIs talk to each other?</sub>
</p>
