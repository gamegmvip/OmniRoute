import { createErrorResponse } from "@/lib/api/errorResponse";

export const dynamic = "force-dynamic";

export async function POST(): Promise<Response> {
  return createErrorResponse({
    status: 410,
    message: "Headroom proxy lifecycle controls were removed in the slim gateway build.",
    type: "invalid_request",
  });
}
