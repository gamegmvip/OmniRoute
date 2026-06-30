import { createSlimRemovedHandler } from "@/lib/api/slimRemoved";

export const dynamic = "force-dynamic";

const removed = createSlimRemovedHandler("Plugins API");

export async function OPTIONS(): Promise<Response> {
  return removed();
}

export async function POST(request: Request): Promise<Response> {
  return removed(request);
}
