import { createSlimRemovedHandler } from "@/lib/api/slimRemoved";

export const dynamic = "force-dynamic";

const removed = createSlimRemovedHandler("Skills API");

export async function GET(request: Request): Promise<Response> {
  return removed(request);
}

export async function POST(request: Request): Promise<Response> {
  return removed(request);
}
