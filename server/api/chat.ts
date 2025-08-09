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
      system:
        "Answer in most minimal format, suitable for a presentation. Output only plain text, no markdown. When i ask about concepts, 500x500 square svg with labeled illustrations with 18px bold #374151 font with nice whitepace. Prevent clipping on svg elements",
    });

    return result.toUIMessageStreamResponse();
  });
});
