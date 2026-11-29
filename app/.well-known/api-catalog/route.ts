import {
  AGENT_SKILL_PATH,
  CHAT_COMPLETIONS_ENDPOINT,
  MCP_ENDPOINT,
  MCP_SERVER_CARD_PATH,
  SEARCH_ENDPOINT,
} from "@/lib/agent-discovery";
import { BASE_URL } from "@/lib/constants";

export const dynamic = "force-static";

const skillDoc = {
  href: `${BASE_URL}${AGENT_SKILL_PATH}`,
  type: "text/markdown",
};

const publicEndpointDoc = {
  href: "https://developers.cloudflare.com/ai-search/api/search/public-endpoint/",
  type: "text/html",
};

// API catalog (RFC 9727). /og is left out on purpose: it renders images on
// the Worker and isn't meant for other clients.
const linkset = [
  {
    anchor: MCP_ENDPOINT,
    "service-desc": [
      {
        href: `${BASE_URL}${MCP_SERVER_CARD_PATH}`,
        type: "application/json",
      },
    ],
    "service-doc": [
      {
        href: "https://developers.cloudflare.com/ai-search/api/search/mcp/",
        type: "text/html",
      },
      skillDoc,
    ],
  },
  {
    anchor: SEARCH_ENDPOINT,
    "service-doc": [publicEndpointDoc, skillDoc],
  },
  {
    anchor: CHAT_COMPLETIONS_ENDPOINT,
    "service-doc": [publicEndpointDoc, skillDoc],
  },
];

export function GET() {
  return new Response(JSON.stringify({ linkset }), {
    headers: {
      "Content-Type":
        'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"',
    },
  });
}
