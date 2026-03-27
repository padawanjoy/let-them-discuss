import { DiscussionResult } from "../core/discussion.js";
import { TurnMessage } from "../core/messages.js";
import * as fs from "fs";
import * as path from "path";

export function generateJSON(result: DiscussionResult): object {
  const turnGroups = new Map<number, TurnMessage[]>();
  for (const msg of result.messages) {
    const existing = turnGroups.get(msg.turn) || [];
    existing.push(msg);
    turnGroups.set(msg.turn, existing);
  }

  const discussion = [];
  for (let turn = 1; turn <= result.turns; turn++) {
    const msgs = turnGroups.get(turn) || [];
    discussion.push({
      turn,
      messages: msgs.map((m) => ({
        participant: m.participant.displayName,
        provider: m.participant.provider.id,
        model: m.participant.model,
        content: m.content,
        timestamp: m.timestamp.toISOString(),
        tokens_used: m.tokensUsed,
      })),
    });
  }

  return {
    meta: {
      tool: "let-them-discuss",
      version: "0.1.0",
      topic: result.topic,
      date: new Date().toISOString(),
      participants: result.participants.map((p) => ({
        name: p.displayName,
        provider: p.provider.id,
        model: p.model,
      })),
      turns: result.turns,
      duration_seconds: Math.round(result.durationMs / 1000),
    },
    discussion,
  };
}

export function saveJSON(result: DiscussionResult, dir: string): string {
  const timestamp = new Date()
    .toISOString()
    .replace(/[:.]/g, "-")
    .slice(0, 19);
  const safeTopic = result.topic
    .slice(0, 40)
    .replace(/[^a-zA-Z0-9가-힣\s]/g, "")
    .replace(/\s+/g, "_");
  const filename = `${timestamp}_${safeTopic}.json`;
  const filePath = path.join(dir, filename);

  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    filePath,
    JSON.stringify(generateJSON(result), null, 2),
    "utf-8"
  );

  return filePath;
}
