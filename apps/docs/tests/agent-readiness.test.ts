import type {ReactElement, ReactNode} from "react";

import {NextRequest} from "next/server";
import {isValidElement} from "react";
import {describe, expect, it, vi} from "vitest";

import AboutPage from "@/app/[lang]/(home)/about/page";
import ContactPage from "@/app/[lang]/(home)/contact/page";
import HomePage from "@/app/[lang]/(home)/page";
import PrivacyPage from "@/app/[lang]/(home)/privacy/page";
import {GET as getMarkdown} from "@/app/agent-markdown/route";
import {GET as getUnknownAgentEndpoint} from "@/app/api/agent/[...path]/route";
import {GET as getAgentPage} from "@/app/api/agent/page/route";
import {GET as searchAgentDocs} from "@/app/api/agent/search/route";
import {GET as getOpenApi} from "@/app/openapi.json/route";
import {searchAgentDocs as searchDocs} from "@/lib/agent-api";
import {getOrganizationJsonLd} from "@/lib/json-ld";
import {generateIndexHeader, generatePlatformIndexHeader} from "@/lib/llms-utils";

const getPages = vi.hoisted(() => vi.fn(() => []));

vi.mock("@/lib/get-llm-text", () => ({
  getLLMText: vi.fn(),
}));
vi.mock("@/lib/source", () => ({
  source: {
    getPage: vi.fn(),
    getPages,
  },
}));

function extractText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join(" ");
  if (!isValidElement(node)) return "";

  const element = node as ReactElement<{
    children?: ReactNode;
    description?: string;
    title?: string;
  }>;

  return [
    element.props.title ?? "",
    element.props.description ?? "",
    extractText(element.props.children),
  ].join(" ");
}

function collectHeadingLevels(node: ReactNode): number[] {
  if (Array.isArray(node)) return node.flatMap(collectHeadingLevels);
  if (!isValidElement(node)) return [];

  const element = node as ReactElement<{children?: ReactNode}>;
  const level =
    typeof element.type === "string" && /^h[1-6]$/.test(element.type)
      ? Number(element.type.slice(1))
      : null;

  return [...(level === null ? [] : [level]), ...collectHeadingLevels(element.props.children)];
}

describe("Papple agent readiness", () => {
  it("ranks noncontiguous documentation query terms with exact component titles first", () => {
    getPages.mockReturnValue([
      {
        data: {description: "Disable a control", title: "Button"},
        slugs: ["react", "components", "button"],
        url: "/docs/react/components/button",
      },
      {
        data: {description: "Button patterns", title: "Button group"},
        slugs: ["react", "components", "button-group"],
        url: "/docs/react/components/button-group",
      },
    ] as never[]);

    try {
      expect(searchDocs("button disabled", "react").map(({title}) => title)).toEqual([
        "Button",
        "Button group",
      ]);
    } finally {
      getPages.mockReturnValue([]);
    }
  });

  it("publishes a typed OpenAPI alias with unique documented operations", async () => {
    const response = getOpenApi(new Request("https://example.com/openapi.json"));
    const document = (await response.json()) as {
      info: {title: string};
      openapi: string;
      paths: Record<string, Record<string, {description?: string; operationId?: string}>>;
    };
    const operations = Object.values(document.paths).flatMap((path) => Object.values(path));
    const operationIds = operations.map((operation) => operation.operationId);

    expect(response.headers.get("content-type")).toContain("application/vnd.oai.openapi+json");
    expect(document.info.title).toBe("Papple Docs Agent API");
    expect(document.openapi).toBe("3.1.0");
    expect(operations.every((operation) => Boolean(operation.description))).toBe(true);
    expect(new Set(operationIds).size).toBe(operationIds.length);
  });

  it.each([
    {appEnv: "production", host: "papple-papple.vercel.app", origin: "https://example.com"},
    {
      appEnv: "preview",
      host: "papple-docs-preview.vercel.app",
      origin: "https://papple-docs-preview.vercel.app",
    },
  ])("publishes $appEnv discovery URLs on $origin", async ({appEnv, host, origin}) => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", appEnv);
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://example.com");
    vi.resetModules();

    try {
      const {GET} = await import("@/app/openapi.json/route");
      const response = GET(
        new Request(`https://${host}/openapi.json`, {
          headers: {"x-forwarded-host": host, "x-forwarded-proto": "https"},
        }),
      );
      const document = (await response.json()) as {servers: {url: string}[]};

      expect(document.servers).toEqual([{url: `${origin}/api/agent`}]);
      expect(response.headers.get("link")).toContain(
        `<${origin}/.well-known/openapi/papple-agent-api.json>`,
      );
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });

  it("returns structured JSON errors from agent API routes", async () => {
    const responses = [
      await searchAgentDocs(new NextRequest("https://example.com/api/agent/search")),
      await getAgentPage(new NextRequest("https://example.com/api/agent/page")),
      getUnknownAgentEndpoint(),
    ];

    for (const response of responses) {
      const body = (await response.json()) as Record<string, unknown>;

      expect(response.status).toBeGreaterThanOrEqual(400);
      expect(response.headers.get("content-type")).toContain("application/json");
      expect(body).toEqual({
        code: expect.any(String),
        error: true,
        hint: expect.any(String),
        message: expect.any(String),
      });
    }
  });

  it("rejects unsupported docs API locales", async () => {
    const responses = [
      await searchAgentDocs(
        new NextRequest("https://example.com/api/agent/search?q=button&locale=fr"),
      ),
      await getAgentPage(
        new NextRequest("https://example.com/api/agent/page?url=/docs/react&locale=fr"),
      ),
    ];

    for (const response of responses) {
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({code: "INVALID_LOCALE", error: true});
    }
  });

  it("varies negotiated markdown by Accept and Accept-Encoding", async () => {
    const request = new NextRequest("https://example.com/agent-markdown?path=/", {
      headers: {
        accept: "text/markdown",
        "x-papple-markdown-path": "/",
      },
    });
    const response = await getMarkdown(request);

    expect(response.headers.get("content-type")).toContain("text/markdown");
    expect(response.headers.get("vary")).toBe("Accept, Accept-Encoding");
    expect(await response.text()).toContain("# Papple");
  });

  it("lists predictable Papple developer resources in llms.txt", () => {
    const header = generateIndexHeader().join("\n");

    expect(header).toContain("Papple OpenAPI specification");
    expect(header).toContain("/openapi.json");
    expect(header).toContain("/react/DESIGN.md");
    expect(header).toContain("/native/DESIGN.md");
    expect(header).toContain("/docs/react/getting-started/cli");
  });

  it("links each platform index to its default theme DESIGN.md", () => {
    expect(generatePlatformIndexHeader("react").join("\n")).toContain("/react/DESIGN.md");
    expect(generatePlatformIndexHeader("native").join("\n")).toContain("/native/DESIGN.md");
  });

  it("adds a verified Papple support contact without fabricating an address", () => {
    const organization = getOrganizationJsonLd();

    expect(organization.contactPoint).toEqual({
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "sales@example.com",
    });
    expect(organization).not.toHaveProperty("address");
  });

  it("ships substantial trust-page copy", () => {
    for (const page of [AboutPage(), ContactPage(), PrivacyPage()]) {
      expect(extractText(page).replace(/\s+/g, " ").trim().length).toBeGreaterThanOrEqual(500);
      expect(collectHeadingLevels(page)).toEqual(expect.arrayContaining([2]));
    }

    const contactText = extractText(ContactPage());
    const privacyText = extractText(PrivacyPage());

    expect(contactText).toContain("sales@example.com");
    expect(contactText).toContain("junior@example.com");
    expect(contactText).not.toContain("jrgarciadev@gmail.com");
    expect(privacyText).toContain("sales@example.com");
    expect(privacyText).toContain("junior@example.com");
    expect(privacyText).not.toContain("jrgarciadev@gmail.com");
    expect(privacyText).toContain("sets no analytics");
    expect(privacyText).toContain("IP address");
  });

  it.each(["en", "cn"])("sends the %s root to the docs", async (lang) => {
    await expect(HomePage({params: Promise.resolve({lang})})).rejects.toMatchObject({
      digest: expect.stringContaining(`;/${lang}/docs/react/getting-started;307;`),
    });
  });
});
