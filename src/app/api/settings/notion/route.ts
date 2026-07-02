import {
  removedFeatureHeadResponse,
  removedFeatureOptionsResponse,
  removedFeatureResponse,
} from "@/app/api/_removedFeature";

export const dynamic = "force-dynamic";

const FEATURE = "knowledge-integration";

export function GET() {
  return removedFeatureResponse(FEATURE);
}

export const POST = GET;
export const PUT = GET;
export const PATCH = GET;
export const DELETE = GET;

export function HEAD() {
  return removedFeatureHeadResponse();
}

export function OPTIONS() {
  return removedFeatureOptionsResponse();
}
