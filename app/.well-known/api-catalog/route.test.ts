import { describe, expect, it } from "vitest";

import {
  CHAT_COMPLETIONS_ENDPOINT,
  MCP_ENDPOINT,
  MCP_SERVER_CARD_PATH,
  SEARCH_ENDPOINT,
} from "@/lib/agent-discovery";

import { GET } from "./route";

interface Link {
  href: string;
}

interface LinksetEntry {
  anchor: string;
  "service-desc"?: Link[];
  "service-doc"?: Link[];
}

async function getLinkset(): Promise<LinksetEntry[]> {
  return (await GET().json()).linkset;
}

describe("api-catalog route", () => {
  it("should serve an RFC 9727 linkset", () => {
    const response = GET();

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe(
      'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"'
    );
  });

  it("should list the public chat.dulapahv.dev APIs", async () => {
    const linkset = await getLinkset();

    expect(linkset.map((entry) => entry.anchor)).toEqual([
      MCP_ENDPOINT,
      SEARCH_ENDPOINT,
      CHAT_COMPLETIONS_ENDPOINT,
    ]);
  });

  it("should describe the MCP endpoint with its server card", async () => {
    const [mcp] = await getLinkset();

    expect(mcp["service-desc"]?.[0].href.endsWith(MCP_SERVER_CARD_PATH)).toBe(
      true
    );
  });

  it("should give every API a service-doc", async () => {
    const linkset = await getLinkset();

    for (const entry of linkset) {
      expect(entry["service-doc"]?.length).toBeGreaterThan(0);
    }
  });

  it("should not advertise the OG image renderer", async () => {
    const body = await GET().text();

    expect(body).not.toContain("/og");
  });
});
