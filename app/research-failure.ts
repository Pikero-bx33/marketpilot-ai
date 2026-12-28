import { APIError } from "openai";

const spendingLimits = new Set([
  "project_spend_limit_exceeded",
  "organization_spend_limit_exceeded",
  "api_key_spend_limit_exceeded",
]);

export function isSpendingLimit(error: unknown) {
  return error instanceof APIError && error.status === 429 && spendingLimits.has(error.code ?? "");
}

export function researchFailure(error: unknown, fallback: string) {
  if (isSpendingLimit(error)) return spendingLimitResponse();
  return Response.json({ error: fallback }, { status: 502 });
}

export function spendingLimitResponse() {
  return Response.json({
    error: "MarketPilot has reached its AI spending limit. Live research is unavailable until the limit resets or is increased. You can still try the guided demo.",
  }, { status: 503 });
}

// Each request tracks its own partial failures across parallel searches.
export function createResearchStatus() {
  let spendingLimitReached = false;
  return {
    get spendingLimitReached() { return spendingLimitReached; },
    onFailure(error: unknown) {
      if (isSpendingLimit(error)) spendingLimitReached = true;
      return null;
    },
  };
}
