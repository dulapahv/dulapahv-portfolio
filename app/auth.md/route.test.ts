import { describe, expect, it } from "vitest";

import {
  CHAT_COMPLETIONS_ENDPOINT,
  MCP_ENDPOINT,
  SEARCH_ENDPOINT,
} from "@/lib/agent-discovery";

import { GET } from "./route";

const AUTH_MD_H1_REGEX = /^# .*auth\.md/u;

describe("auth.md route", () => {
  it("should serve Markdown with an auth.md H1", async () => {
    const response = GET();
    const body = await response.text();

    expect(response.headers.get("Content-Type")).toBe(
      "text/markdown; charset=utf-8"
    );
    expect(body.split("\n")[0]).toMatch(AUTH_MD_H1_REGEX);
    expect(body).not.toContain("—");
  });

  it("should name every public endpoint", async () => {
    const body = await GET().text();

    expect(body).toContain(MCP_ENDPOINT);
    expect(body).toContain(SEARCH_ENDPOINT);
    expect(body).toContain(CHAT_COMPLETIONS_ENDPOINT);
  });
});
