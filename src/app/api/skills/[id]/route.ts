import { createSlimRemovedHandler } from "@/lib/api/slimRemoved";

export const dynamic = "force-dynamic";

const removed = createSlimRemovedHandler("Skills API");

export async function DELETE(request: Request): Promise<Response> {
  return removed(request);
}

export async function PUT(request: Request): Promise<Response> {
  return removed(request);
}
