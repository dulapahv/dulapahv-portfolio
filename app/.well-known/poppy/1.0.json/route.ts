import { MCP_ENDPOINT, SITE_DOMAIN } from "@/lib/agent-discovery";
import { NAME } from "@/lib/constants";

export const dynamic = "force-static";

export function GET() {
  return Response.json({
    protocol_version: "1.0",
    organization: { name: NAME, domain: SITE_DOMAIN },
    web: {},
    apis: [
      {
        type: "mcp",
        url: MCP_ENDPOINT,
        description: `Search ${NAME}'s projects, blog posts and work experience`,
      },
    ],
  });
}
