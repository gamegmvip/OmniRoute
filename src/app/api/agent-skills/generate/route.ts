import { createSlimRemovedHandler } from "@/lib/api/slimRemoved";

export const dynamic = "force-dynamic";

const removed = createSlimRemovedHandler("Agent Skills API");

export async function POST(request: Request): Promise<Response> {
  return removed(request);
}
