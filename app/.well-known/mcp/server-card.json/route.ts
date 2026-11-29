import { MCP_ENDPOINT } from "@/lib/agent-discovery";
import { BASE_URL, NAME } from "@/lib/constants";

export const dynamic = "force-static";

// MCP server card (SEP-1649)
const serverCard = {
  name: "dev.dulapahv/search-agent",
  title: "Search Agent",
  description: `Natural-language search over ${NAME}'s portfolio: blog posts, projects, and work experience.`,
  version: "1.0.0",
  websiteUrl: BASE_URL,
  protocolVersion: "2025-06-18",
  // Mirrors the initialize response of the AI Search MCP server.
  serverInfo: {
    name: "Cloudflare AI Search",
    version: "1.0.0",
  },
  url: MCP_ENDPOINT,
  endpoint: MCP_ENDPOINT,
  transport: {
    type: "streamable-http",
    endpoint: MCP_ENDPOINT,
  },
  remotes: [
    {
      type: "streamable-http",
      url: MCP_ENDPOINT,
    },
  ],
  capabilities: {
    tools: { listChanged: true },
  },
  tools: [
    {
      name: "search",
      description:
        "Search the portfolio's pages and return the matching chunks with their page URLs.",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string", description: "The input query." },
        },
        required: ["query"],
      },
    },
  ],
  resources: [],
  prompts: [],
};

export function GET() {
  return Response.json(serverCard);
}
