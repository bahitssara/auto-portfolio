// Checks that ANTHROPIC_API_KEY works, has credit, can use the configured model, and accepts the exact
// request shape resume import sends (same model, same schema). Run with: npm run check:anthropic
// It loads .env itself, and prints no key beyond its first characters and no resume data.
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { extractionSchema } from "../src/lib/resume-extraction-schema";

const key = process.env.ANTHROPIC_API_KEY?.trim();
const model = process.env.ANTHROPIC_MODEL?.trim() || "claude-opus-5-5";

if (!key) {
  console.error("ANTHROPIC_API_KEY is not set. Add it to .env (ANTHROPIC_API_KEY=sk-ant-...) with no quotes or spaces.");
  process.exit(1);
}
console.log(`Key: ${key.slice(0, 7)}… (${key.length} characters)   Model: ${model}`);
if (!key.startsWith("sk-ant-")) console.warn("Warning: Anthropic API keys start with sk-ant-. Is this the right value?");

const client = new Anthropic({ timeout: 90_000, maxRetries: 0 });

async function step(name: string, run: () => Promise<unknown>) {
  try {
    await run();
    console.log(`PASS  ${name}`);
    return true;
  } catch (error) {
    const e = error as { status?: number; error?: { error?: { message?: string } }; message?: string };
    console.log(`FAIL  ${name}\n      ${e.status ?? ""} ${String(e.error?.error?.message ?? e.message ?? error).slice(0, 400)}`);
    return false;
  }
}

const basic = await step("a plain request works (key, credit and model access)", () =>
  client.messages.create({ model, max_tokens: 16, messages: [{ role: "user", content: "Reply with OK." }] }),
);

if (basic) {
  await step("the real resume schema is accepted (what resume import sends)", () =>
    client.messages.create({
      model,
      max_tokens: 2000,
      system: "Extract structured data from the resume text. Leave fields empty when the resume does not state them.",
      messages: [{ role: "user", content: "<resume>\nJane Doe\nSoftware Engineer\njane@example.com\nAcme Corp, Engineer, 2022 to present\n</resume>" }],
      output_config: { format: zodOutputFormat(extractionSchema) },
    }),
  );
}
