import chalk from "chalk";
import { Participant } from "../providers/base.js";

const BUBBLE_WIDTH = 72;
const INNER_WIDTH = BUBBLE_WIDTH - 2; // 1 space padding on each side inside │...│

/**
 * Get the visual display width of a string, accounting for:
 * - CJK characters (2 columns each)
 * - ANSI escape codes (0 columns)
 */
function displayWidth(str: string): number {
  // Strip ANSI
  const clean = str.replace(/\x1b\[[0-9;]*m/g, "");
  let width = 0;
  for (const ch of clean) {
    const code = ch.codePointAt(0)!;
    if (isCJK(code)) {
      width += 2;
    } else {
      width += 1;
    }
  }
  return width;
}

function isCJK(code: number): boolean {
  return (
    (code >= 0x1100 && code <= 0x115f) ||  // Hangul Jamo
    (code >= 0x2e80 && code <= 0x303e) ||  // CJK Radicals
    (code >= 0x3040 && code <= 0x309f) ||  // Hiragana
    (code >= 0x30a0 && code <= 0x30ff) ||  // Katakana
    (code >= 0x3400 && code <= 0x4dbf) ||  // CJK Unified Ext A
    (code >= 0x4e00 && code <= 0x9fff) ||  // CJK Unified
    (code >= 0xac00 && code <= 0xd7af) ||  // Hangul Syllables
    (code >= 0xf900 && code <= 0xfaff) ||  // CJK Compat Ideographs
    (code >= 0xfe30 && code <= 0xfe4f) ||  // CJK Compat Forms
    (code >= 0xff01 && code <= 0xff60) ||  // Fullwidth Forms
    (code >= 0x20000 && code <= 0x2a6df) || // CJK Unified Ext B
    (code >= 0x2a700 && code <= 0x2ceaf)    // CJK Unified Ext C-F
  );
}

function wrapText(text: string, maxWidth: number): string[] {
  const result: string[] = [];
  const paragraphs = text.split("\n");

  for (const para of paragraphs) {
    if (para.trim().length === 0) {
      result.push("");
      continue;
    }

    let line = "";
    let lineWidth = 0;

    for (const ch of para) {
      const charWidth = isCJK(ch.codePointAt(0)!) ? 2 : 1;

      if (lineWidth + charWidth > maxWidth) {
        result.push(line);
        line = ch;
        lineWidth = charWidth;
      } else {
        line += ch;
        lineWidth += charWidth;
      }
    }
    if (line) result.push(line);
  }
  return result;
}

function bubbleLine(text: string): string {
  const w = displayWidth(text);
  const pad = Math.max(0, INNER_WIDTH - w);
  return chalk.dim("  │") + ` ${text}${" ".repeat(pad)} ` + chalk.dim("│");
}

// ── Public API ────────────────────────────────────────

export function showTurnHeader(turn: number, totalTurns: number): void {
  console.log();
  const label = ` TURN ${turn} / ${totalTurns} `;
  const pad = Math.max(0, Math.floor((BUBBLE_WIDTH - label.length) / 2));
  const line = "─".repeat(pad);
  console.log(chalk.dim(`  ${line}${chalk.bold.white(label)}${line}`));
  console.log();
}

export function showParticipantHeader(participant: Participant): void {
  const colorFn = (chalk as any)[participant.color] || chalk.white;
  console.log(`  ${colorFn.bold(participant.displayName)}`);
  console.log(chalk.dim(`  ╭${"─".repeat(BUBBLE_WIDTH)}╮`));
}

export function showParticipantFooter(_participant: Participant): void {
  console.log(chalk.dim(`  ╰${"─".repeat(BUBBLE_WIDTH)}╯`));
  console.log();
  console.log();
}

/**
 * Render completed content inside the bubble
 */
export function writeBubbleContent(content: string): void {
  const lines = wrapText(content.trim(), INNER_WIDTH);
  for (const line of lines) {
    console.log(bubbleLine(line));
  }
}

/**
 * Show a typing animation dot (call repeatedly during streaming)
 */
let dotCount = 0;
let dotInterval: ReturnType<typeof setInterval> | null = null;

export function startTypingIndicator(): void {
  dotCount = 0;
  // Render typing line using bubbleLine for exact width match
  const typingText = "typing   ";
  const pad = " ".repeat(Math.max(0, INNER_WIDTH - typingText.length));
  const typingLine = chalk.dim("  │") + ` ${chalk.dim(typingText)}${pad} ` + chalk.dim("│");
  process.stdout.write(typingLine);
  process.stdout.write(`\n${chalk.dim("  ╰" + "─".repeat(BUBBLE_WIDTH) + "╯")}`);
  process.stdout.write("\x1b[1A");
  dotInterval = setInterval(() => {
    dotCount = (dotCount + 1) % 4;
    const dots = ".".repeat(dotCount) + " ".repeat(3 - dotCount);
    const text = "typing" + dots;
    const innerPad = " ".repeat(Math.max(0, INNER_WIDTH - text.length));
    process.stdout.write(`\r${chalk.dim("  │")} ${chalk.dim(text)}${innerPad} ${chalk.dim("│")}`);
  }, 400);
}

export function stopTypingIndicator(): void {
  if (dotInterval) {
    clearInterval(dotInterval);
    dotInterval = null;
  }
  // Clear typing line and the footer below it (2 lines)
  process.stdout.write("\x1b[2K");       // clear typing line
  process.stdout.write("\n\x1b[2K");     // move down, clear footer line
  process.stdout.write("\x1b[1A");       // move back up
  process.stdout.write("\r");            // carriage return
}

export function showDiscussionComplete(
  topic: string,
  participantCount: number,
  turnsCompleted: number,
  totalMessages: number,
  durationMs: number
): void {
  const mins = Math.floor(durationMs / 60000);
  const secs = Math.floor((durationMs % 60000) / 1000);
  const duration = `${mins}m ${secs.toString().padStart(2, "0")}s`;

  console.log();
  console.log(chalk.dim(`  ${"═".repeat(BUBBLE_WIDTH)}`));
  console.log(chalk.green.bold("  \u2705 Discussion complete!"));
  console.log();
  console.log(`  \u{1f4cb} Topic: ${chalk.bold(`"${topic}"`)}`);
  console.log(`  \u{1f465} Participants: ${participantCount}`);
  console.log(`  \u{1f504} Turns completed: ${turnsCompleted}`);
  console.log(`  \u{1f4ac} Total messages: ${totalMessages}`);
  console.log(`  \u23f1\ufe0f  Duration: ${duration}`);
  console.log(chalk.dim(`  ${"═".repeat(BUBBLE_WIDTH)}`));
  console.log();
}

export function showError(message: string): void {
  console.log(chalk.red(`  \u274c ${message}`));
}

export function showWarning(message: string): void {
  console.log(chalk.yellow(`  \u26a0\ufe0f  ${message}`));
}

export function showSkip(participantName: string, reason: string): void {
  console.log(chalk.yellow(`  \u26a0\ufe0f  Skipping ${participantName}: ${reason}`));
}
