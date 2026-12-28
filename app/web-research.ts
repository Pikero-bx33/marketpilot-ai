import "server-only";

import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { z } from "zod";
import type { CitedText } from "./live-report";
import { getResearchModel } from "./research-model";

export function sourceKey(rawUrl: string) {
  try {
    const url = new URL(rawUrl);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return null;
    url.hash = "";
    return url.href;
  } catch {
    return null;
  }
}

type WebResearchOptions<Schema extends z.ZodType> = {
  apiKey: string;
  input: string;
  instructions: string;
  schema: Schema;
  formatName: string;
  maxOutputTokens: number;
  timeout: number;
  signal: AbortSignal;
  country?: string;
};

export async function researchWeb<Schema extends z.ZodType>(options: WebResearchOptions<Schema>) {
  const openai = new OpenAI({ apiKey: options.apiKey, timeout: options.timeout, maxRetries: 0 });
  const response = await openai.responses.parse({
    model: getResearchModel(),
    reasoning: { effort: "low" },
    instructions: options.instructions,
    input: options.input,
    tools: [{ type: "web_search", search_context_size: "medium", user_location: { type: "approximate", country: options.country } }],
    tool_choice: "required",
    include: ["web_search_call.action.sources"],
    text: { format: zodTextFormat(options.schema, options.formatName) },
    max_output_tokens: options.maxOutputTokens,
    store: false,
  }, { signal: options.signal });

  const sources = new Map<string, string>();
  for (const item of response.output) {
    if (item.type !== "web_search_call" || item.status !== "completed" || item.action.type !== "search") continue;
    for (const source of item.action.sources ?? []) {
      const key = sourceKey(source.url);
      if (key) sources.set(key, source.url);
    }
  }

  const result = response.output_parsed;
  if (response.status !== "completed" || !result || sources.size === 0) return null;

  function verify<T extends CitedText>(finding: T | null): T | null {
    const value = finding?.value.trim();
    if (!finding || !value || value.toLowerCase() === "unknown" || !finding.sourceUrls.length) return null;

    const sourceUrls = new Set<string>();
    for (const candidate of finding.sourceUrls) {
      const key = sourceKey(candidate);
      const source = key && sources.get(key);
      if (!source) return null;
      sourceUrls.add(source);
    }
    return { ...finding, value, sourceUrls: [...sourceUrls] };
  }

  return { result, verify, sources: [...sources.values()] };
}
