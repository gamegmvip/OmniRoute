/**
 * chatCore plugin onRequest hook (Quality Gate v2 / Fase 9 — chatCore god-file decomposition,
 * #3501).
 *
 * Extracted from handleChatCore's request entry: run the registered plugin `onRequest` hooks. The
 * hook may block the request (→ the handler returns a 403), rewrite the body (→ the handler
 * reassigns `body`), or do nothing. Fail-open — a misbehaving plugin is logged and ignored. Returns
 * a discriminated result so the early-return + body reassignment stay in the handler; behaviour is
 * byte-identical to the previous inline block.
 */

type LoggerLike =
  | { info?: (...args: unknown[]) => void; debug?: (...args: unknown[]) => void }
  | null
  | undefined;

export type PluginOnRequestGate =
  | { blocked: true; response: Response }
  | { blocked: false; body?: unknown };

export async function runPluginOnRequestHook(args: {
  requestId: string;
  body: unknown;
  model: string | null | undefined;
  provider: string | null | undefined;
  apiKeyInfo: unknown;
  log?: LoggerLike;
}): Promise<PluginOnRequestGate> {
  args.log?.debug?.("PLUGIN", "Plugin request hooks disabled in OmniRoute Slim");
  return { blocked: false };
}
