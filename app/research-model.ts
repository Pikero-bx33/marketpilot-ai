import "server-only";

export function getResearchModel() {
  return process.env.OPENAI_RESEARCH_MODEL?.trim() || "gpt-6-luna";
}
