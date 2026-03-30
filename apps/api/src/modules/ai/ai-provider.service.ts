import { Injectable } from "@nestjs/common";

type ToneVariant = "professional" | "friendly" | "empathetic" | "concise";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ChatCompletionRequest {
  messages: ChatMessage[];
  model?: string;
  temperature?: number;
  tone?: ToneVariant;
}

interface ChatCompletionChoice {
  index: number;
  message: ChatMessage;
  finish_reason: "stop" | "length";
}

interface ChatCompletionResponse {
  id: string;
  object: "chat.completion";
  created: number;
  model: string;
  choices: ChatCompletionChoice[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

const TONE_TEMPLATES: Record<
  ToneVariant,
  { greeting: string; closer: string; wrapper: (summary: string, action: string) => string }
> = {
  professional: {
    greeting: "Thank you for reaching out.",
    closer: "Please don't hesitate to contact us if you need further assistance.",
    wrapper: (summary, action) =>
      `Based on our documentation, ${summary}. ${action}`,
  },
  friendly: {
    greeting: "Hey there! Thanks for getting in touch.",
    closer: "Let us know if there's anything else we can help with!",
    wrapper: (summary, action) =>
      `Great question! ${summary}. ${action}`,
  },
  empathetic: {
    greeting: "I understand this can be frustrating, and I appreciate your patience.",
    closer: "We're here for you every step of the way. Don't hesitate to reach out again.",
    wrapper: (summary, action) =>
      `I understand your concern. ${summary}. Rest assured, we'll get this sorted out. ${action}`,
  },
  concise: {
    greeting: "",
    closer: "",
    wrapper: (summary, action) => `${summary}. ${action}`,
  },
};

@Injectable()
export class AiProviderService {
  /**
   * Mimics the OpenAI chat completion API.
   * Generates a structured reply from matched knowledge chunks and tone.
   * Isolated so it can be swapped for a real LLM provider (OpenAI, Anthropic, etc.) later.
   */
  async complete(request: ChatCompletionRequest): Promise<ChatCompletionResponse> {
    const model = request.model ?? "sf-gpt-4o-mock";
    const tone: ToneVariant = request.tone ?? "professional";
    const template = TONE_TEMPLATES[tone];

    // Extract knowledge chunk content from the system message
    const systemMessage = request.messages.find((m) => m.role === "system");
    const userMessage = [...request.messages].reverse().find((m) => m.role === "user");

    const chunks = this.parseChunksFromSystemPrompt(systemMessage?.content ?? "");
    const replyText = this.buildReply(chunks, template, userMessage?.content ?? "");

    const promptTokens = this.estimateTokens(request.messages.map((m) => m.content).join(" "));
    const completionTokens = this.estimateTokens(replyText);

    return {
      id: `chatcmpl-${this.generateId()}`,
      object: "chat.completion",
      created: Math.floor(Date.now() / 1000),
      model,
      choices: [
        {
          index: 0,
          message: { role: "assistant", content: replyText },
          finish_reason: "stop",
        },
      ],
      usage: {
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: promptTokens + completionTokens,
      },
    };
  }

  private parseChunksFromSystemPrompt(systemContent: string): string[] {
    // Chunks are injected as numbered sections: [1] content\n[2] content\n...
    const chunkPattern = /\[(\d+)\]\s*(.+?)(?=\[\d+\]|$)/gs;
    const chunks: string[] = [];
    let match: RegExpExecArray | null;

    while ((match = chunkPattern.exec(systemContent)) !== null) {
      const content = match[2].trim();
      if (content) chunks.push(content);
    }

    return chunks;
  }

  private buildReply(
    chunks: string[],
    template: (typeof TONE_TEMPLATES)[ToneVariant],
    _userMessage: string,
  ): string {
    if (chunks.length === 0) {
      const parts = [
        template.greeting,
        "I wasn't able to find a specific answer in our knowledge base for this question. Let me connect you with a team member who can help.",
        template.closer,
      ].filter(Boolean);
      return parts.join(" ");
    }

    // Build a summary from chunks with citation markers
    const summaryParts = chunks.map((chunk, i) => {
      const trimmed = chunk.length > 180 ? `${chunk.slice(0, 177)}...` : chunk;
      return `${trimmed} [${i + 1}]`;
    });

    const summary = summaryParts.join(" Additionally, ");
    const action =
      chunks.length > 1
        ? "Please try the steps outlined above and let us know how it goes"
        : "Please follow the steps above and let us know if that resolves the issue";

    const body = template.wrapper(summary, action);

    const parts = [template.greeting, body, template.closer].filter(Boolean);
    return parts.join("\n\n");
  }

  private estimateTokens(text: string): number {
    return Math.max(1, Math.ceil(text.split(/\s+/).length * 1.3));
  }

  private generateId(): string {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let id = "";
    for (let i = 0; i < 24; i++) {
      id += chars[Math.floor(Math.random() * chars.length)];
    }
    return id;
  }
}
