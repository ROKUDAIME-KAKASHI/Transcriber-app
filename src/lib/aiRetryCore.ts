type Reply = { text: string; finishReason?: string; usage?: { outputTokens?: number; outputTokenDetails?: { reasoningTokens?: number } } };

/**
 * GLM sometimes spends its whole output limit on hidden thinking and sends back no text. When that
 * happens, ask Claude Haiku once instead, with double the limit because Haiku can think first too.
 * Every empty reply is logged with its reason, never its content.
 * If the last reply is still empty it is returned as is; the caller decides what to tell the user.
 */
export async function retryWhenEmpty<R extends Reply>(
  choice: "glm" | "haiku",
  call: (model: "glm" | "haiku", limitFactor: number) => Promise<R>,
  log: (message: string) => void
): Promise<R> {
  const attempt = async (model: "glm" | "haiku", limitFactor: number) => {
    const r = await call(model, limitFactor);
    const empty = !r.text.trim();
    if (empty) {
      log(
        `empty AI reply from ${model}: finish=${r.finishReason ?? "unknown"} ` +
          `output=${r.usage?.outputTokens ?? "?"} thinking=${r.usage?.outputTokenDetails?.reasoningTokens ?? "?"}`
      );
    }
    return { r, empty };
  };
  const first = await attempt(choice, 1);
  if (!first.empty || choice === "haiku") return first.r;
  return (await attempt("haiku", 2)).r;
}
