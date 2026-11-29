import {
  AGENT_SKILL_PATH,
  CHAT_COMPLETIONS_ENDPOINT,
  MCP_ENDPOINT,
  SEARCH_ENDPOINT,
} from "@/lib/agent-discovery";
import { BASE_URL } from "@/lib/constants";
import { markdownResponse } from "@/lib/text-response";

export const dynamic = "force-static";

const AUTH_MD = [
  "# dulapahv.dev auth.md",
  "",
  "Agents don't need to register, sign in or hold credentials to use dulapahv.dev.",
  "",
  "## Audience",
  "",
  "Any agent or automated client.",
  "",
  "## Registration",
  "",
  "None. There is no registration endpoint and no accounts.",
  "",
  "## Methods",
  "",
  "Anonymous access only. Send requests without an `Authorization` header.",
  "",
  "## Credentials",
  "",
  "None are issued and none are accepted. These endpoints are public:",
  "",
  `- ${BASE_URL} and its plain-text files, such as ${BASE_URL}/llms.txt (GET)`,
  `- ${MCP_ENDPOINT} (MCP over Streamable HTTP)`,
  `- ${SEARCH_ENDPOINT} (POST)`,
  `- ${CHAT_COMPLETIONS_ENDPOINT} (POST)`,
  "",
  `How to call them: ${BASE_URL}${AGENT_SKILL_PATH}`,
  "",
].join("\n");

export function GET() {
  return markdownResponse(AUTH_MD);
}
