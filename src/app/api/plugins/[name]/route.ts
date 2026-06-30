import { createSlimRemovedHandler } from "@/lib/api/slimRemoved";

export const dynamic = "force-dynamic";

const removed = createSlimRemovedHandler("Plugins API");

export async function OPTIONS(): Promise<Response> {
  return removed();
}

export async function GET(request: Request): Promise<Response> {
  return removed(request);
}

export async function DELETE(request: Request): Promise<Response> {
  return removed(request);
}
