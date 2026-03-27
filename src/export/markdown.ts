import { DiscussionResult } from "../core/discussion.js";
import { TurnMessage } from "../core/messages.js";
import * as fs from "fs";
import * as path from "path";

export function generateMarkdown(result: DiscussionResult): string {
  const date = new Date().toISOString().replace("T", " ").slice(0, 19);
  const participantNames = result.participants
    .map((p) => p.displayName)
    .join(", ");

  let md = `# Let Them Discuss — Transcript\n\n`;
  md += `**Topic**: ${result.topic}  \n`;
  md += `**Date**: ${date}  \n`;
  md += `**Participants**: ${participantNames}  \n`;
  md += `**Turns**: ${result.turns}  \n\n`;
  md += `---\n\n`;

  // Group messages by turn
  const turnGroups = new Map<number, TurnMessage[]>();
  for (const msg of result.messages) {
    const existing = turnGroups.get(msg.turn) || [];
    existing.push(msg);
    turnGroups.set(msg.turn, existing);
  }

  for (let turn = 1; turn <= result.turns; turn++) {
    md += `## Turn ${turn}\n\n`;
    const msgs = turnGroups.get(turn) || [];
    for (const msg of msgs) {
      md += `### ${msg.participant.displayName}\n\n`;
      md += `${msg.content}\n\n`;
    }
    md += `---\n\n`;
  }

  return md;
}

export function saveMarkdown(
  result: DiscussionResult,
  dir: string
): string {
  const timestamp = new Date()
    .toISOString()
    .replace(/[:.]/g, "-")
    .slice(0, 19);
  const safeTopic = result.topic
    .slice(0, 40)
    .replace(/[^a-zA-Z0-9가-힣\s]/g, "")
    .replace(/\s+/g, "_");
  const filename = `${timestamp}_${safeTopic}.md`;
  const filePath = path.join(dir, filename);

  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, generateMarkdown(result), "utf-8");

  return filePath;
}
