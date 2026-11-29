import { AGENT_SKILL_MD } from "@/lib/agent-skill";
import { markdownResponse } from "@/lib/text-response";

export const dynamic = "force-static";

export function GET() {
  return markdownResponse(AGENT_SKILL_MD);
}
