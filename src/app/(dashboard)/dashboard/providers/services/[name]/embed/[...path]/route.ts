export const dynamic = "force-dynamic";

function removedServiceResponse(): Response {
  return Response.json({ error: "embedded-services-removed" }, { status: 404 });
}

export function GET(): Response {
  return removedServiceResponse();
}

export function POST(): Response {
  return removedServiceResponse();
}

export function PUT(): Response {
  return removedServiceResponse();
}

export function PATCH(): Response {
  return removedServiceResponse();
}

export function DELETE(): Response {
  return removedServiceResponse();
}

export function HEAD(): Response {
  return new Response(null, { status: 404 });
}

export function OPTIONS(): Response {
  return removedServiceResponse();
}
