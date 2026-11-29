// @vitest-environment node
import { createHash } from "node:crypto";

import { describe, expect, it } from "vitest";

import { AGENT_SKILL_PATH } from "@/lib/agent-discovery";

import { GET as getSkill } from "../dulapahv-portfolio/SKILL.md/route";
import { GET as getIndex } from "./route";

describe("agent skills discovery", () => {
  it("should serve the SKILL.md as Markdown with frontmatter", async () => {
    const response = getSkill();
    const body = await response.text();

    expect(response.headers.get("Content-Type")).toBe(
      "text/markdown; charset=utf-8"
    );
    expect(body.startsWith("---\nname: dulapahv-portfolio\n")).toBe(true);
    expect(body).toContain("\ndescription: ");
    expect(body).not.toContain("—");
  });

  it("should keep frontmatter values valid as plain YAML scalars", async () => {
    const body = await getSkill().text();
    const frontmatter = body.split("\n---\n")[0].split("\n").slice(1);

    for (const line of frontmatter) {
      const value = line.slice(line.indexOf(": ") + 2);
      expect(value).not.toContain(": ");
      expect(value).not.toContain(" #");
    }
  });

  it("should list the skill with the v0.2.0 schema", async () => {
    const index = await (await getIndex()).json();

    expect(index.$schema).toBe(
      "https://schemas.agentskills.io/discovery/0.2.0/schema.json"
    );
    expect(index.skills).toHaveLength(1);
    expect(index.skills[0]).toMatchObject({
      name: "dulapahv-portfolio",
      type: "skill-md",
    });
    expect(index.skills[0].description.length).toBeGreaterThan(0);
    expect(index.skills[0].url.endsWith(AGENT_SKILL_PATH)).toBe(true);
  });

  it("should publish the sha256 digest of the served SKILL.md bytes", async () => {
    const index = await (await getIndex()).json();
    const served = Buffer.from(await getSkill().arrayBuffer());
    const expected = createHash("sha256").update(served).digest("hex");

    expect(index.skills[0].digest).toBe(`sha256:${expected}`);
  });
});
