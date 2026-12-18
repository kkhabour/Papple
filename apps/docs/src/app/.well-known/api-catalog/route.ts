import {
  LINKSET_HEADERS,
  absoluteUrl,
  getAgentServiceBaseUrl,
  getRequestOrigin,
} from "@/lib/agent-discovery";

export const dynamic = "force-dynamic";
export const revalidate = false;

export async function GET(request: Request) {
  const origin = getRequestOrigin(request);
  const agentApi = getAgentServiceBaseUrl(origin);

  return new Response(
    JSON.stringify(
      {
        linkset: [
          {
            anchor: agentApi,
            "service-desc": [
              {
                href: absoluteUrl(origin, "/openapi.json"),
                type: "application/vnd.oai.openapi+json",
              },
              {
                href: absoluteUrl(origin, "/.well-known/openapi/papple-agent-api.json"),
                type: "application/vnd.oai.openapi+json",
              },
            ],
            "service-doc": [
              {
                href: absoluteUrl(origin, "/api/agent"),
                type: "application/json",
              },
              {
                href: absoluteUrl(origin, "/docs/react/getting-started/llms-txt"),
                type: "text/html",
              },
              {
                href: absoluteUrl(origin, "/llms.txt"),
                type: "text/plain",
              },
            ],
            status: [
              {
                href: absoluteUrl(origin, "/api/agent/health"),
                type: "application/json",
              },
            ],
          },
        ],
      },
      null,
      2,
    ),
    {headers: LINKSET_HEADERS},
  );
}
