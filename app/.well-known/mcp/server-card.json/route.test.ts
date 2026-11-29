import { describe, expect, it } from "vitest";

import { MCP_ENDPOINT } from "@/lib/agent-discovery";

import { GET } from "./route";

describe("MCP server card route", () => {
  it("should match the live AI Search MCP server", async () => {
    const card = await GET().json();

    expect(card.serverInfo).toEqual({
      name: "Cloudflare AI Search",
      version: "1.0.0",
    });
    expect(card.url).toBe(MCP_ENDPOINT);
    expect(card.transport).toEqual({
      type: "streamable-http",
      endpoint: MCP_ENDPOINT,
    });
  });

  it("should list only the search tool", async () => {
    const card = await GET().json();

    expect(card.tools.map((tool: { name: string }) => tool.name)).toEqual([
      "search",
    ]);
  });
});
