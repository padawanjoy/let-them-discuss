import chalk from "chalk";
import { Participant, ProviderConfig, ProviderAdapter } from "../providers/base.js";
import { PROVIDERS, ProviderEntry } from "../providers/registry.js";
import { OpenAICompatAdapter } from "../providers/openai-compat.js";
import { AnthropicAdapter } from "../providers/anthropic.js";

const PARTICIPANT_COLORS = [
  "cyan", "magenta", "yellow", "green", "blue", "red",
  "cyanBright", "magentaBright", "yellowBright", "greenBright",
  "blueBright", "redBright",
] as const;

function createAdapter(config: ProviderConfig, apiKey: string): ProviderAdapter {
  if (config.format === "anthropic") {
    return new AnthropicAdapter(config, apiKey);
  }
  return new OpenAICompatAdapter(config, apiKey);
}

async function getInquirer() {
  return (await import("inquirer")).default;
}

export async function promptTopic(): Promise<string> {
  const inquirer = await getInquirer();
  while (true) {
    const { topic } = await inquirer.prompt([{
      type: "input",
      name: "topic",
      message: "What topic should they discuss?",
      prefix: "\u{1f4cb}",
    }]);
    if (topic.trim()) return topic.trim();
    console.log(chalk.red("  Topic cannot be empty. Please try again."));
  }
}

export async function promptParticipants(): Promise<Participant[]> {
  const inquirer = await getInquirer();
  const participants: Participant[] = [];
  const DONE_VALUE = "__done__";

  while (true) {
    if (participants.length > 0) {
      console.log();
      console.log(chalk.dim("  Current participants:"));
      participants.forEach((p, i) => {
        const colorFn = (chalk as any)[p.color] || chalk.white;
        console.log(chalk.dim(`    ${i + 1}. `) + colorFn(p.displayName) + chalk.dim(` (${p.model})`));
      });
    }

    const choices = PROVIDERS.map((entry) => ({
      name: `${entry.menuLabel}`,
      value: entry.config.id,
    }));
    choices.push(new (inquirer as any).Separator("─────────────────────────────────────"));
    choices.push({
      name: participants.length >= 2
        ? chalk.green(`\u2705 Done — start with ${participants.length} AIs`)
        : chalk.dim(`\u2705 Done (need at least 2 participants)`),
      value: DONE_VALUE,
    });

    const { provider } = await inquirer.prompt([{
      type: "list",
      name: "provider",
      message: `Select AI participant ${chalk.dim(`(${participants.length} selected)`)}`,
      prefix: "\u{1f916}",
      choices,
      pageSize: 16,
      loop: false,
    }]);

    if (provider === DONE_VALUE) {
      if (participants.length < 2) {
        console.log(chalk.red("  You need at least 2 participants. Please add more."));
        continue;
      }
      if (participants.length > 5) {
        console.log(chalk.yellow(`  \u26a0\ufe0f  Warning: ${participants.length} participants means higher API costs per turn.`));
      }
      return participants;
    }

    const entry = PROVIDERS.find((p) => p.config.id === provider)!;
    const participant = await setupParticipant(inquirer, entry, participants.length);
    if (participant) {
      participants.push(participant);
      console.log(chalk.green(`  \u2705 Participant added: ${participant.displayName}`));
    }
  }
}

async function setupParticipant(
  inquirer: any,
  entry: ProviderEntry,
  index: number
): Promise<Participant | null> {
  let config = { ...entry.config };

  // Custom endpoint: ask for URL and model
  if (config.id === "custom") {
    const { url } = await inquirer.prompt([{
      type: "input",
      name: "url",
      message: "Enter the base URL (e.g., http://localhost:11434/v1):",
    }]);
    if (!url.trim()) {
      console.log(chalk.red("  URL cannot be empty."));
      return null;
    }
    config.baseURL = url.trim();

    const { model } = await inquirer.prompt([{
      type: "input",
      name: "model",
      message: "Enter model name:",
    }]);
    if (!model.trim()) {
      console.log(chalk.red("  Model name cannot be empty."));
      return null;
    }
    config.defaultModel = model.trim();
  }

  // Model selection (if models available)
  let selectedModel = config.defaultModel!;
  if (entry.models.length > 0) {
    const { model } = await inquirer.prompt([{
      type: "list",
      name: "model",
      message: `Select a model:`,
      prefix: "\u{1f9e0}",
      choices: entry.models.map((m) => ({
        name: m.label,
        value: m.id,
      })),
      pageSize: 10,
      loop: false,
    }]);
    selectedModel = model;
  }

  // API key
  const envKey = config.envKey ? process.env[config.envKey] : undefined;
  let apiKey: string;

  if (envKey) {
    console.log(chalk.dim(`  Using API key from environment (${config.envKey})`));
    apiKey = envKey;
  } else {
    const { key } = await inquirer.prompt([{
      type: "password",
      name: "key",
      message: `Enter your ${config.name} API key:`,
      prefix: "\u{1f511}",
      mask: "*",
    }]);
    apiKey = key.trim();
    if (!apiKey) {
      console.log(chalk.red("  API key cannot be empty."));
      return null;
    }
  }

  // Validate
  const adapter = createAdapter(config, apiKey);
  process.stdout.write(chalk.dim("  Verifying API key..."));
  const validation = await adapter.validateKey();

  if (!validation.valid) {
    console.log(chalk.red(` Failed: ${validation.error}`));
    return null;
  }
  console.log(chalk.green(` OK`));

  // Display name
  const modelLabel = entry.models.find((m) => m.id === selectedModel)?.label || selectedModel;
  const defaultName = `${config.name} ${modelLabel.split("(")[0].trim()}`;
  const { name } = await inquirer.prompt([{
    type: "input",
    name: "name",
    message: `Display name:`,
    prefix: "\u{1f4dd}",
    default: defaultName,
  }]);

  const color = PARTICIPANT_COLORS[index % PARTICIPANT_COLORS.length];

  return {
    id: `${config.id}-${index}`,
    displayName: name || defaultName,
    provider: config,
    model: selectedModel,
    apiKey,
    adapter,
    color,
  };
}

export async function promptTurns(participantCount: number): Promise<number> {
  const inquirer = await getInquirer();

  const { choice } = await inquirer.prompt([{
    type: "list",
    name: "choice",
    message: "How many discussion turns? " + chalk.dim("(1 turn = every participant speaks once)"),
    prefix: "\u{1f504}",
    choices: [
      { name: "5 turns", value: 5 },
      { name: "10 turns", value: 10 },
      { name: "15 turns", value: 15 },
      { name: "Custom (enter a number)", value: -1 },
    ],
    loop: false,
  }]);

  let turns = choice;
  if (turns === -1) {
    const { custom } = await inquirer.prompt([{
      type: "number",
      name: "custom",
      message: "Enter number of turns (1-100):",
      default: 5,
    }]);
    turns = Math.max(1, Math.min(100, custom || 5));
  }

  const totalCalls = turns * participantCount;
  console.log(chalk.dim(`  \u{1f4ca} This will make approximately ${totalCalls} API calls.`));

  return turns;
}

export async function promptConfirm(
  topic: string,
  participants: Participant[],
  turns: number
): Promise<boolean> {
  const inquirer = await getInquirer();
  const totalCalls = turns * participants.length;

  console.log();
  console.log(chalk.gray("────────────────────────────────────────────────────"));
  console.log(`  \u{1f4cb} Topic: ${chalk.bold(`"${topic}"`)}`);
  console.log();
  console.log(`  \u{1f465} Participants (${participants.length}):`);
  participants.forEach((p, i) => {
    const colorFn = (chalk as any)[p.color] || chalk.white;
    console.log(`     ${i + 1}. ${colorFn(p.displayName)} ${chalk.dim(`(${p.model})`)}`);
  });
  console.log();
  console.log(`  \u{1f504} Turns: ${turns} (total ${totalCalls} API calls)`);
  console.log(chalk.gray("────────────────────────────────────────────────────"));
  console.log();

  const { confirm } = await inquirer.prompt([{
    type: "confirm",
    name: "confirm",
    message: "Start the discussion?",
    prefix: "\u{1f680}",
    default: true,
  }]);

  return confirm;
}

export async function promptPostDiscussion(): Promise<"save-md" | "save-json" | "new" | "exit"> {
  const inquirer = await getInquirer();
  const { action } = await inquirer.prompt([{
    type: "list",
    name: "action",
    message: "What would you like to do?",
    choices: [
      { name: "\u{1f4be} Save transcript (Markdown)", value: "save-md" },
      { name: "\u{1f4be} Save transcript (JSON)", value: "save-json" },
      { name: "\u{1f504} Start a new discussion", value: "new" },
      { name: "\u{1f6aa} Exit", value: "exit" },
    ],
    loop: false,
  }]);
  return action;
}
