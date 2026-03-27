#!/usr/bin/env node

import "dotenv/config";
import chalk from "chalk";
import * as path from "path";
import { fileURLToPath } from "url";

import { showIntro } from "./ui/intro.js";
import {
  promptTopic,
  promptParticipants,
  promptTurns,
  promptConfirm,
  promptPostDiscussion,
} from "./ui/prompts.js";
import { showDiscussionComplete } from "./ui/display.js";
import { runDiscussion, DiscussionResult } from "./core/discussion.js";
import { saveMarkdown } from "./export/markdown.js";
import { saveJSON } from "./export/json.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TRANSCRIPTS_DIR = path.resolve(__dirname, "..", "transcripts");

async function main(): Promise<void> {
  showIntro();

  let running = true;

  while (running) {
    // Step 1: Topic
    const topic = await promptTopic();

    // Step 2: Participants
    const participants = await promptParticipants();

    // Step 3: Turns
    const turns = await promptTurns(participants.length);

    // Step 4: Confirm
    const confirmed = await promptConfirm(topic, participants, turns);
    if (!confirmed) {
      console.log(chalk.dim("  Discussion cancelled."));
      continue;
    }

    // Step 5: Run discussion
    const result = await runDiscussion(topic, participants, turns);

    // Step 6: Complete
    showDiscussionComplete(
      result.topic,
      result.participants.length,
      result.turns,
      result.messages.length,
      result.durationMs
    );

    // Post-discussion actions
    let postDone = false;
    while (!postDone) {
      const action = await promptPostDiscussion();

      switch (action) {
        case "save-md": {
          const filePath = saveMarkdown(result, TRANSCRIPTS_DIR);
          console.log(chalk.green(`  \U0001f4be Saved: ${filePath}`));
          break;
        }
        case "save-json": {
          const filePath = saveJSON(result, TRANSCRIPTS_DIR);
          console.log(chalk.green(`  \U0001f4be Saved: ${filePath}`));
          break;
        }
        case "new":
          postDone = true;
          break;
        case "exit":
          postDone = true;
          running = false;
          break;
      }
    }
  }

  console.log(chalk.dim("\n  Goodbye!\n"));
}

main().catch((err) => {
  console.error(chalk.red(`\nFatal error: ${err.message}`));
  process.exit(1);
});
