import { getRequest } from "@tanstack/react-start/server";

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type WorkerRequest = Request & {
  runtime?: {
    cloudflare?: {
      env?: {
        AI?: {
          run(
            model: string,
            input: { messages: ChatMessage[]; max_tokens: number },
          ): Promise<{ response?: string }>;
        };
      };
    };
  };
};

export async function generateConciergeReply(messages: ChatMessage[]): Promise<string> {
  const request = getRequest() as WorkerRequest;
  const ai = request.runtime?.cloudflare?.env?.AI;
  if (!ai) throw new Error("Missing Workers AI binding");
  const result = await ai.run("@cf/meta/llama-3.1-8b-instruct-fast", {
    messages,
    max_tokens: 350,
  });
  return result.response ?? "";
}
