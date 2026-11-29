import {
  AGENT_SKILL_NAME,
  AGENT_SKILL_PATH,
  MCP_SERVER_CARD_PATH,
  SITE_DOMAIN,
} from "@/lib/agent-discovery";
import { AGENT_SKILL_DESCRIPTION } from "@/lib/agent-skill";
import { BASE_URL, NAME } from "@/lib/constants";

export const dynamic = "force-static";

// Agentic Resource Discovery. The MCP queries are ones the live search answers
// with the right page.
const manifest = {
  specVersion: "1.0",
  host: { displayName: NAME, identifier: BASE_URL },
  entries: [
    {
      identifier: `urn:air:${SITE_DOMAIN}:portfolio-search:mcp`,
      displayName: "Portfolio search",
      type: "application/mcp-server-card+json",
      url: `${BASE_URL}${MCP_SERVER_CARD_PATH}`,
      description: `Search ${NAME}'s projects, blog posts and work experience.`,
      capabilities: ["search"],
      representativeQueries: [
        `What projects has ${NAME} built?`,
        "What has DulapahV written about Tailwind CSS?",
        "What is gistda-sphere-react?",
      ],
    },
    {
      identifier: `urn:air:${SITE_DOMAIN}:${AGENT_SKILL_NAME}:skill`,
      displayName: "DulapahV portfolio",
      type: "application/agent-skills+md",
      url: `${BASE_URL}${AGENT_SKILL_PATH}`,
      description: AGENT_SKILL_DESCRIPTION,
      representativeQueries: [
        `Where does ${NAME} work?`,
        "What are DulapahV's technical skills?",
        `How can I contact ${NAME}?`,
      ],
    },
  ],
};

export function GET() {
  return Response.json(manifest, {
    headers: { "Access-Control-Allow-Origin": "*" },
  });
}
