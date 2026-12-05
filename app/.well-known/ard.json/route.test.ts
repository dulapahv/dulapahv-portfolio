import { describe, expect, it } from "vitest";

import { AGENT_SKILL_PATH, MCP_SERVER_CARD_PATH } from "@/lib/agent-discovery";
import { BASE_URL } from "@/lib/constants";

import { GET } from "./route";

interface Entry {
  data?: unknown;
  displayName: string;
  identifier: string;
  representativeQueries: string[];
  type: string;
  url: string;
}

const IDENTIFIER_REGEX = /^urn:air:dulapahv\.dev:[a-z0-9-]+:[a-z0-9-]+$/u;

describe("ard.json route", () => {
  it("should serve a manifest that any origin can read", async () => {
    const response = GET();
    const manifest = await response.json();

    expect(response.headers.get("Content-Type")).toBe("application/json");
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(manifest.specVersion).toBe("1.0");
    expect(manifest.host.displayName).toBeTruthy();
    expect(manifest.host.identifier).toBe(BASE_URL);
  });

  it("should list only the MCP server and the agent skill", async () => {
    const { entries }: { entries: Entry[] } = await GET().json();

    expect(entries.map(({ type, url }) => [type, url])).toEqual([
      [
        "application/mcp-server-card+json",
        `${BASE_URL}${MCP_SERVER_CARD_PATH}`,
      ],
      ["application/agent-skills+md", `${BASE_URL}${AGENT_SKILL_PATH}`],
    ]);
  });

  it("should give every entry the fields needed for discovery", async () => {
    const { entries }: { entries: Entry[] } = await GET().json();

    for (const entry of entries) {
      expect(entry.identifier).toMatch(IDENTIFIER_REGEX);
      expect(entry.displayName).toBeTruthy();
      expect(entry.data).toBeUndefined();
      expect(entry.representativeQueries.length).toBeGreaterThanOrEqual(2);
      expect(entry.representativeQueries.length).toBeLessThanOrEqual(5);
    }
    expect(new Set(entries.map(({ identifier }) => identifier)).size).toBe(
      entries.length
    );
  });
});
