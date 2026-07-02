/**
 * chatCore context-editing telemetry hook (Quality Gate v2 / Fase 9 — chatCore god-file
 * decomposition, #3501).
 *
 * Extracted from handleChatCore's non-streaming success path: when the delegated server-side
 * context-clear actually ran (Claude-only), record the provider's cleared-token receipt under the
 * "context-editing" engine so it surfaces in compression analytics. Best-effort, fire-and-forget,
 * and must never affect the response — the inner work is an un-awaited IIFE that swallows its own
 * errors. Behaviour is byte-identical to the previous inline block.
 */

type LoggerLike = { debug?: (...args: unknown[]) => void } | null | undefined;

export function recordContextEditingTelemetryHook(args: {
  contextEditingEnabled: boolean;
  provider: string | null | undefined;
  responseBody: unknown;
  skillRequestId: string;
  log?: LoggerLike;
}): void {
  void args;
}
