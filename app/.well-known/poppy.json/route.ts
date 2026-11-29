import { POPPY_1_0_PATH, SITE_DOMAIN } from "@/lib/agent-discovery";
import { BASE_URL, NAME } from "@/lib/constants";

export const dynamic = "force-static";

// Personal Agent Protocol. isitagentready.com only checks for 0.1, where listing
// an API requires OAuth. Agents on 1.0 use the linked document instead.
export function GET() {
  return Response.json({
    protocol_version: "0.1",
    supported_versions: { "1.0": `${BASE_URL}${POPPY_1_0_PATH}` },
    organization: { name: NAME, domain: SITE_DOMAIN },
    web: {},
  });
}
