import { AGENT_SKILL_NAME, AGENT_SKILL_PATH } from "@/lib/agent-discovery";
import { AGENT_SKILL_DESCRIPTION, agentSkillDigest } from "@/lib/agent-skill";
import { BASE_URL } from "@/lib/constants";

export const dynamic = "force-static";

// Agent Skills Discovery v0.2.0
export async function GET() {
  return Response.json({
    $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    skills: [
      {
        name: AGENT_SKILL_NAME,
        type: "skill-md",
        description: AGENT_SKILL_DESCRIPTION,
        url: `${BASE_URL}${AGENT_SKILL_PATH}`,
        digest: await agentSkillDigest(),
      },
    ],
  });
}
