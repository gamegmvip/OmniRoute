import { createSlimRemovedHandler } from "@/lib/api/slimRemoved";

export const dynamic = "force-dynamic";

const removed = createSlimRemovedHandler("MCP API");

export async function POST(request: Request): Promise<Response> {
  return removed(request);
}

export async function GET(request: Request): Promise<Response> {
  return removed(request);
}

export async function DELETE(request: Request): Promise<Response> {
  return removed(request);
}
