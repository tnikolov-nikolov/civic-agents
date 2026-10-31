import OpenAI from "openai";
import dotenv from "dotenv";
import { LLMOptions } from "./agent";

dotenv.config();

const DEFAULT_MODEL = "gpt-4.1-mini";
const DEFAULT_TEMPERATURE = 0.2;
const DEFAULT_MAX_TOKENS = 4096;

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function callLLM(
  system: string,
  user: string,
  options?: LLMOptions
): Promise<string> {
  const res = await client.chat.completions.create({
    model: options?.model ?? DEFAULT_MODEL,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    temperature: options?.temperature ?? DEFAULT_TEMPERATURE,
    max_tokens: options?.maxTokens ?? DEFAULT_MAX_TOKENS,
  });

  return res.choices[0].message.content ?? "";
}
