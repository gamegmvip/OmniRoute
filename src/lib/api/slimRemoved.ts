import { createErrorResponse } from "@/lib/api/errorResponse";
import { requireManagementAuth } from "@/lib/api/requireManagementAuth";

export function createSlimRemovedHandler(featureName: string) {
  return async function slimRemovedHandler(request?: Request): Promise<Response> {
    if (request) {
      const authError = await requireManagementAuth(request);
      if (authError) return authError;
    }

    return createErrorResponse({
      status: 410,
      message: `${featureName} was removed in the slim gateway build.`,
      type: "invalid_request",
    });
  };
}
