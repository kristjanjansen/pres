import { streamText, UIMessage, convertToModelMessages } from "ai";
import { createOpenAI } from "@ai-sdk/openai";

export default defineLazyEventHandler(async () => {
  const apiKey = useRuntimeConfig().openaiApiKey;
  if (!apiKey) throw new Error("Missing OpenAI API key");
  const openai = createOpenAI({
    apiKey: apiKey,
  });

  return defineEventHandler(async (event: any) => {
    const { messages }: { messages: UIMessage[] } = await readBody(event);

    const result = streamText({
      model: openai("gpt-5-nano"),
      messages: convertToModelMessages(messages),
      providerOptions: {
        openai: { reasoningEffort: "medium" }, // minimal low medium high
      },
      system:
        "Answer in most minimal format, suitable for a presentation. Output fours sentences, similar length, each separated by newlines",
    });

    return result.toUIMessageStreamResponse();
  });
});
