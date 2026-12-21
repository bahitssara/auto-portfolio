import "server-only";

import Anthropic from "@anthropic-ai/sdk";

/** Resume import is optional. Without a key the dashboard says so and manual editing is unaffected. */
export function llmIsConfigured() {
  return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
}

/** Defaults to the most capable model. Set ANTHROPIC_MODEL (for example claude-haiku-5-5) to trade quality for cost. */
export function llmModel() {
  return process.env.ANTHROPIC_MODEL?.trim() || "claude-opus-5-5";
}

let client: Anthropic | undefined;

/** The SDK reads ANTHROPIC_API_KEY and ANTHROPIC_BASE_URL from the environment itself. */
export function getAnthropic() {
  return (client ??= new Anthropic({ timeout: 120_000, maxRetries: 1 }));
}
