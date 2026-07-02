const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

export function removedFeatureResponse(feature: string, status = 410): Response {
  return new Response(
    JSON.stringify({
      error: "feature_removed",
      feature,
      message: `${feature} is not available in OmniRoute Slim.`,
    }),
    {
      status,
      headers: JSON_HEADERS,
    }
  );
}

export function removedFeatureHeadResponse(status = 410): Response {
  return new Response(null, {
    status,
    headers: {
      "Cache-Control": JSON_HEADERS["Cache-Control"],
    },
  });
}

export function removedFeatureOptionsResponse(status = 410): Response {
  return new Response(null, {
    status,
    headers: {
      ...JSON_HEADERS,
      Allow: "GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS",
    },
  });
}
