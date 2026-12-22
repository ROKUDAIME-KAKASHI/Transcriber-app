import { generateText } from "ai";
import { summaryModel } from "./ai";
import type { SummaryModel } from "./aiModels";
import { retryWhenEmpty } from "./aiRetryCore";
import { logServerError } from "./serverLog";

type AiTextOptions = {
  system?: string;
  prompt: string;
  maxOutputTokens: number;
  maxRetries: number;
  /** Shared by both attempts, so the retry never runs past the route's own time limit. */
  abortSignal: AbortSignal;
};

/** generateText with the Claude Haiku retry for empty GLM replies. Server-side only. */
export function generateAiText(route: string, choice: SummaryModel, options: AiTextOptions) {
  return retryWhenEmpty(
    choice,
    (model, limitFactor) =>
      generateText({ ...options, model: summaryModel(model), maxOutputTokens: options.maxOutputTokens * limitFactor }),
    (message) => logServerError(route, message)
  );
}
