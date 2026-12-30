import { describe, it, expect, vi } from "vitest";
import { createVisionAI, createOpenAI, createGroq } from "../../packages/sdk/src/index";

describe("SDK provider options & capability accuracy", () => {
  it("forwards custom fetch option to instantiated provider adapter", async () => {
    const customFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: "chatcmpl-test",
          model: "gpt-4o",
          choices: [
            {
              index: 0,
              message: { role: "assistant", content: "ok" },
              finish_reason: "stop",
            },
          ],
          usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      )
    );

    const ai = createVisionAI({
      provider: "openai",
      apiKey: "test-key",
      fetch: customFetch as unknown as typeof fetch,
    });

    const res = await ai.chat("hello");
    expect(customFetch).toHaveBeenCalledTimes(1);
    expect(res.text).toBe("ok");
  });

  it("reports accurate audio capabilities for OpenAI and Groq providers", () => {
    const openai = createOpenAI({ apiKey: "test-key" });
    const groq = createGroq({ apiKey: "test-key" });
    expect(openai.capabilities.speechToText).toBe(false);
    expect(openai.capabilities.textToSpeech).toBe(false);
    expect(groq.capabilities.speechToText).toBe(false);
    expect(groq.capabilities.textToSpeech).toBe(false);
  });
});
