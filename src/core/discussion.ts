import { Participant } from "../providers/base.js";
import { MessageManager, TurnMessage } from "./messages.js";
import {
  showTurnHeader,
  showParticipantHeader,
  showParticipantFooter,
  writeBubbleContent,
  startTypingIndicator,
  stopTypingIndicator,
  showSkip,
} from "../ui/display.js";

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000;

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

export interface DiscussionResult {
  topic: string;
  participants: Participant[];
  turns: number;
  messages: TurnMessage[];
  durationMs: number;
}

export async function runDiscussion(
  topic: string,
  participants: Participant[],
  totalTurns: number
): Promise<DiscussionResult> {
  const messageManager = new MessageManager();
  const startTime = Date.now();

  for (let turn = 1; turn <= totalTurns; turn++) {
    showTurnHeader(turn, totalTurns);

    for (const participant of participants) {
      showParticipantHeader(participant);

      const messages = messageManager.buildMessages(
        participant,
        participants,
        topic,
        turn,
        totalTurns
      );

      let response: {
        content: string;
        tokensUsed: { input: number; output: number };
      } | null = null;
      let lastError: Error | null = null;

      for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
          // Show typing indicator while waiting
          startTypingIndicator();

          let collected = "";

          response = await participant.adapter.sendMessage(
            messages,
            participant.model,
            true,
            {
              onToken: (token: string) => {
                collected += token;
              },
              onDone: () => {
                // streaming finished
              },
              onError: (err: Error) => {
                lastError = err;
              },
            }
          );

          stopTypingIndicator();

          if (response.content) {
            // Render the complete response inside the bubble
            writeBubbleContent(response.content);
            break;
          }
        } catch (err: any) {
          stopTypingIndicator();
          lastError = err;
          if (attempt < MAX_RETRIES) {
            const isRateLimit =
              err.message?.includes("429") ||
              err.message?.toLowerCase().includes("rate");
            const delay = isRateLimit
              ? RETRY_DELAY_MS * attempt * 2
              : RETRY_DELAY_MS * attempt;
            showSkip(
              participant.displayName,
              `Attempt ${attempt} failed, retrying in ${delay / 1000}s...`
            );
            await sleep(delay);
          }
        }
      }

      if (!response || !response.content) {
        stopTypingIndicator();
        showSkip(
          participant.displayName,
          `Failed after ${MAX_RETRIES} attempts: ${lastError?.message || "unknown error"}`
        );
        showParticipantFooter(participant);
        continue;
      }

      showParticipantFooter(participant);

      messageManager.addMessage({
        participant,
        turn,
        content: response.content,
        timestamp: new Date(),
        tokensUsed: response.tokensUsed,
      });
    }
  }

  const durationMs = Date.now() - startTime;

  return {
    topic,
    participants,
    turns: totalTurns,
    messages: messageManager.getHistory(),
    durationMs,
  };
}
