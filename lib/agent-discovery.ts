export const SITE_DOMAIN = "dulapahv.dev";

export const CHAT_API_ORIGIN = "https://chat.dulapahv.dev";
export const MCP_ENDPOINT = `${CHAT_API_ORIGIN}/mcp`;
export const SEARCH_ENDPOINT = `${CHAT_API_ORIGIN}/search`;
export const CHAT_COMPLETIONS_ENDPOINT = `${CHAT_API_ORIGIN}/chat/completions`;

export const MCP_SERVER_CARD_PATH = "/.well-known/mcp/server-card.json";
export const API_CATALOG_PATH = "/.well-known/api-catalog";
export const ARD_PATH = "/.well-known/ard.json";
export const POPPY_1_0_PATH = "/.well-known/poppy/1.0.json";
export const AGENT_SKILL_NAME = "dulapahv-portfolio";
export const AGENT_SKILL_PATH = `/.well-known/agent-skills/${AGENT_SKILL_NAME}/SKILL.md`;

export const AGENT_LINK_HEADER = [
  '</llms.txt>; rel="describedby"; type="text/plain"; title="Portfolio summary for language models"',
  '</llms-full.txt>; rel="alternate"; type="text/plain"; title="Full portfolio for language models"',
  '</bio.txt>; rel="alternate"; type="text/plain"; title="Biography for language models"',
  '</sitemap.xml>; rel="sitemap"; type="application/xml"',
  `<${MCP_SERVER_CARD_PATH}>; rel="service-desc"; type="application/json"; title="MCP server card"`,
  `<${API_CATALOG_PATH}>; rel="api-catalog"; type="application/linkset+json"`,
].join(", ");
