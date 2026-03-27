import chalk from "chalk";

const VERSION = "0.1.0";

// "Let them discuss" in 5x5 block font
// Each letter is 5 rows tall, variable width
const LETTERS: Record<string, string[]> = {
  L: ["█    ", "█    ", "█    ", "█    ", "█████"],
  e: ["█████", "█    ", "█████", "█    ", "█████"],
  t: ["█████", "  █  ", "  █  ", "  █  ", "  █  "],
  h: ["█   █", "█   █", "█████", "█   █", "█   █"],
  m: ["█   █", "██ ██", "█ █ █", "█   █", "█   █"],
  d: ["████ ", "█   █", "█   █", "█   █", "████ "],
  i: ["█████", "  █  ", "  █  ", "  █  ", "█████"],
  s: ["█████", "█    ", "█████", "    █", "█████"],
  c: ["█████", "█    ", "█    ", "█    ", "█████"],
  u: ["█   █", "█   █", "█   █", "█   █", "█████"],
  " ": ["   ", "   ", "   ", "   ", "   "],
};

// Gradient: sky blue → green → purple → orange
const GRADIENT = [
  "#4fc3f7", "#3dc4e0", "#2dc5c9", "#26c6b2",
  "#2ec89e", "#36c98a", "#3ecb76", "#4caf50",
  "#5ea05a", "#709264", "#82836e", "#8b6fa8",
  "#9461b5", "#9d53c2", "#a74bcf", "#b04abf",
  "#c4529e", "#d45a7e", "#e4725e", "#f58b3e",
  "#ff9800",
];

function getGradientColor(x: number, totalWidth: number): string {
  const idx = Math.floor((x / Math.max(1, totalWidth - 1)) * (GRADIENT.length - 1));
  return GRADIENT[Math.min(idx, GRADIENT.length - 1)];
}

export function showIntro(): void {
  const text = "Let them discuss";

  // Build the 5-row banner
  const rows: string[][] = [[], [], [], [], []];
  for (const ch of text) {
    const letter = LETTERS[ch];
    if (!letter) continue;
    for (let r = 0; r < 5; r++) {
      rows[r].push(...letter[r].split(""), " ");
    }
  }

  const totalWidth = rows[0].length;

  console.log();

  for (let r = 0; r < 5; r++) {
    let line = "  ";
    for (let x = 0; x < rows[r].length; x++) {
      const ch = rows[r][x];
      if (ch === "█") {
        const color = getGradientColor(x, totalWidth);
        line += chalk.hex(color)("█");
      } else {
        line += " ";
      }
    }
    console.log(line);
  }

  console.log();
  console.log(
    `  ${chalk.bold("let-them-discuss")} ${chalk.dim(`v${VERSION}`)}`
  );
  console.log(
    chalk.dim(
      "  Watch AI models freely discuss any topic — no instructions, just conversation."
    )
  );
  console.log();
}
