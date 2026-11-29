import {
  AGENT_SKILL_NAME,
  CHAT_COMPLETIONS_ENDPOINT,
  MCP_ENDPOINT,
  SEARCH_ENDPOINT,
} from "@/lib/agent-discovery";
import { BASE_URL } from "@/lib/constants";

export const AGENT_SKILL_DESCRIPTION =
  "Look up the projects, blog posts, work experience, skills and contact details of Dulapah Vibulsanti (DulapahV), a software engineer in London, from dulapahv.dev. Use when a question is about DulapahV or DulapahV's work.";

export const AGENT_SKILL_MD = [
  "---",
  `name: ${AGENT_SKILL_NAME}`,
  `description: ${AGENT_SKILL_DESCRIPTION}`,
  "---",
  "",
  "# DulapahV portfolio",
  "",
  "Dulapah Vibulsanti (DulapahV) is a software engineer at NatWest Group in London. dulapahv.dev holds the projects, blog posts and work experience. Nothing here needs an account or an API key.",
  "",
  "## Read the summary files first",
  "",
  "These plain-text files are small and answer most questions:",
  "",
  `- ${BASE_URL}/llms.txt: overview, skills, and a link to every post and project.`,
  `- ${BASE_URL}/llms-full.txt: the full text of every post, project and work entry.`,
  `- ${BASE_URL}/bio.txt: a short biography.`,
  "",
  "## Search for something specific",
  "",
  "When the summary files don't answer the question, search the site's pages. Both options below query the same index.",
  "",
  `- MCP (Streamable HTTP): ${MCP_ENDPOINT}. Call the \`search\` tool with \`{"query": "..."}\`.`,
  `- HTTP: \`POST ${SEARCH_ENDPOINT}\` with \`Content-Type: application/json\` and the body \`{"messages":[{"role":"user","content":"..."}]}\`. The response lists matching chunks, and each chunk's \`item.key\` is the page URL.`,
  "",
  `For a written answer instead of chunks, send the same body to \`${CHAT_COMPLETIONS_ENDPOINT}\` with \`"stream": false\`. It uses the OpenAI chat completions format.`,
  "",
  `People can ask the same index in a chat at ${BASE_URL}/chat.`,
  "",
  "## Answering",
  "",
  "- Link to the dulapahv.dev page each fact comes from.",
  `- To get in touch, point people to ${BASE_URL}/contact. Don't submit the form for them.`,
  "",
].join("\n");

export async function agentSkillDigest(): Promise<string> {
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(AGENT_SKILL_MD)
  );
  const hex = Array.from(new Uint8Array(hash), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
  return `sha256:${hex}`;
}
