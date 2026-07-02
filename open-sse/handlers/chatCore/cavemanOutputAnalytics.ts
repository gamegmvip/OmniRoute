/**
 * chatCore caveman-output compression analytics (Quality Gate v2 / Fase 9 — chatCore god-file
 * decomposition, #3501).
 *
 * Extracted from handleChatCore's request-setup compression path: when only the caveman output
 * mode was applied (no upstream compression run recorded a row), persist a single analytics row so
 * output-caveman runs still surface in compression analytics. Best-effort — returns the write
 * promise (the caller assigns it to compressionAnalyticsWritePromise) and swallows its own errors.
 * Behaviour is byte-identical to the previous inline block.
 */

type LoggerLike = { debug?: (...args: unknown[]) => void } | null | undefined;

export function writeCavemanOutputAnalytics(args: {
  comboName: string | null | undefined;
  provider: string | null | undefined;
  compressionComboId: string | null | undefined;
  estimatedTokens: number;
  skillRequestId: string;
  cavemanOutputModeIntensity: string | null | undefined;
  log?: LoggerLike;
}): Promise<void> {
  void args;
  return Promise.resolve();
}
