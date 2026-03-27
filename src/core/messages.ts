import { ChatMessage, Participant } from "../providers/base.js";

export interface TurnMessage {
  participant: Participant;
  turn: number;
  content: string;
  timestamp: Date;
  tokensUsed: { input: number; output: number };
}

export class MessageManager {
  private history: TurnMessage[] = [];

  addMessage(msg: TurnMessage): void {
    this.history.push(msg);
  }

  getHistory(): TurnMessage[] {
    return [...this.history];
  }

  /**
   * Build the messages array for a specific participant's next turn.
   *
   * All conversation history is passed as a single formatted transcript
   * in a user message, so the AI clearly sees who said what regardless
   * of the number of participants.
   */
  buildMessages(
    participant: Participant,
    allParticipants: Participant[],
    topic: string,
    currentTurn: number,
    totalTurns: number
  ): ChatMessage[] {
    const participantList = allParticipants
      .map((p) => p.displayName)
      .join(", ");

    const isLastTurn = currentTurn === totalTurns;
    let systemContent = `You are "${participant.displayName}" in a group discussion with ${allParticipants.length} participants: ${participantList}.

IMPORTANT RULES:
- You are ONLY "${participant.displayName}". Write ONLY your own response.
- Do NOT simulate, quote, or write dialogue for other participants.
- Do NOT prefix your response with your own name.
- Respond naturally as one person speaking in a conversation.
- Respond in plain text only. Do not use markdown formatting.
- Stay focused on the given topic. Do not go off-topic.
- This is turn ${currentTurn} of ${totalTurns}.`;
    if (isLastTurn) {
      systemContent +=
        "\n- This is the final turn. Share your final thoughts and conclusion on the topic.";
    }

    const messages: ChatMessage[] = [
      { role: "system", content: systemContent },
    ];

    // Build a single transcript of all previous conversation
    if (this.history.length > 0) {
      let transcript = "";
      let lastTurn = 0;

      for (const msg of this.history) {
        if (msg.turn !== lastTurn) {
          if (transcript) transcript += "\n";
          transcript += `--- Turn ${msg.turn} ---\n`;
          lastTurn = msg.turn;
        }
        const marker = msg.participant.id === participant.id ? " (you)" : "";
        transcript += `${msg.participant.displayName}${marker}:\n${msg.content}\n\n`;
      }

      messages.push({
        role: "user",
        content: `Topic: "${topic}"\n\nConversation so far:\n\n${transcript}---\n\nNow it's your turn. Respond as "${participant.displayName}".`,
      });
    } else {
      messages.push({
        role: "user",
        content: `Topic: "${topic}"\n\nYou are the first to speak. Share your thoughts on this topic.`,
      });
    }

    return messages;
  }
}
