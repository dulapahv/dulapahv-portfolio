import { describe, expect, it } from "vitest";

import { MCP_ENDPOINT } from "@/lib/agent-discovery";
import { BASE_URL, NAME } from "@/lib/constants";

import { GET as getVersion1 } from "../poppy/1.0.json/route";
import { GET } from "./route";

const organization = { name: NAME, domain: "dulapahv.dev" };

describe("Personal Agent Protocol routes", () => {
  it("should describe only the website in 0.1 and link to 1.0", async () => {
    expect(await GET().json()).toEqual({
      protocol_version: "0.1",
      supported_versions: {
        "1.0": `${BASE_URL}/.well-known/poppy/1.0.json`,
      },
      organization,
      web: {},
    });
  });

  it("should add the MCP server in 1.0 without claiming any sign-in", async () => {
    expect(await getVersion1().json()).toEqual({
      protocol_version: "1.0",
      organization,
      web: {},
      apis: [
        { type: "mcp", url: MCP_ENDPOINT, description: expect.any(String) },
      ],
    });
  });
});
