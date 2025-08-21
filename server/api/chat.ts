import { streamText, UIMessage, convertToModelMessages } from "ai";
import { createOpenAI } from "@ai-sdk/openai";

export default defineLazyEventHandler(async () => {
  const apiKey = useRuntimeConfig().openaiApiKey;
  const openai = createOpenAI({
    apiKey: apiKey,
  });

  return defineEventHandler(async (event: any) => {
    const { messages }: { messages: UIMessage[] } = await readBody(event);
    // TODO: Do I have tokens left?
    const result = streamText({
      model: openai("gpt-5-nano"),
      messages: convertToModelMessages(messages),
      providerOptions: {
        openai: { reasoningEffort: "medium" }, // minimal low medium high
      },
      system:
        "Answer in most minimal format, suitable for a presentation. Output 3 or 6 or 9 sentences (prefrer 3), maximum 30 words each, each separated by newlines. When work with lists, use <mark> tags for indicating step number in the beginning of sentence",
    });

    return result.toUIMessageStreamResponse();
  });
});
