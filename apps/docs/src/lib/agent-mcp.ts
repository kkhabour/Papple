import {
  MCP_PACKAGE_VERSION,
  NATIVE_MCP_API_URL,
  REACT_MCP_API_URL,
  absoluteUrl,
} from "@/lib/agent-discovery";

export function getMcpServerCard(origin: string) {
  return {
    $schema: "https://modelcontextprotocol.io/schemas/server-card/draft.json",
    capabilities: {
      prompts: false,
      resources: false,
      tools: true,
    },
    description:
      "Papple MCP servers expose read-only Papple React and Papple Native documentation, component metadata, source references, styles, and theme variables to AI coding agents.",
    endpoint: absoluteUrl(origin, "/.well-known/mcp/server-card.json"),
    links: {
      docs: [
        absoluteUrl(origin, "/docs/react/getting-started/mcp-server"),
        absoluteUrl(origin, "/docs/native/getting-started/mcp-server"),
      ],
      npm: [
        "https://www.npmjs.com/package/@heroui/react-mcp",
        "https://www.npmjs.com/package/@heroui/native-mcp",
      ],
      serverCard: absoluteUrl(origin, "/.well-known/mcp/server-card.json"),
      source: "https://github.com/heroui-inc/heroui-mcp",
    },
    notes:
      "Papple's supported MCP transport is stdio through the published npm packages. This well-known document is a discovery handshake for those existing servers, not a Streamable HTTP MCP endpoint.",
    serverInfo: {
      name: "Papple MCP",
      version: MCP_PACKAGE_VERSION,
    },
    tools: [
      {
        description: "List all available Papple v3 React components.",
        name: "list_components",
        package: "@papple/react-mcp",
      },
      {
        description: "Get complete React component documentation.",
        name: "get_component_docs",
        package: "@papple/react-mcp",
      },
      {
        description: "Get React component TypeScript source code.",
        name: "get_component_source_code",
        package: "@papple/react-mcp",
      },
      {
        description: "Get React component CSS source styles.",
        name: "get_component_source_styles",
        package: "@papple/react-mcp",
      },
      {
        description: "Get Papple React theme variables.",
        name: "get_theme_variables",
        package: "@papple/react-mcp",
      },
      {
        description: "Browse full Papple React documentation.",
        name: "get_docs",
        package: "@papple/react-mcp",
      },
      {
        description: "List all available Papple Native components.",
        name: "list_components",
        package: "@papple/native-mcp",
      },
      {
        description: "Get complete Native component documentation.",
        name: "get_component_docs",
        package: "@papple/native-mcp",
      },
      {
        description: "Get Papple Native theme variables.",
        name: "get_theme_variables",
        package: "@papple/native-mcp",
      },
      {
        description: "Browse full Papple Native documentation.",
        name: "get_docs",
        package: "@papple/native-mcp",
      },
    ],
    transports: [
      {
        args: ["-y", "@papple/react-mcp@latest"],
        command: "npx",
        dataApi: REACT_MCP_API_URL,
        package: "@papple/react-mcp",
        type: "stdio",
      },
      {
        args: ["-y", "@papple/native-mcp@latest"],
        command: "npx",
        dataApi: NATIVE_MCP_API_URL,
        package: "@papple/native-mcp",
        type: "stdio",
      },
    ],
  };
}
