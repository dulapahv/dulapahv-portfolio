import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

// Real slugs, so the tests can compare against the files in content/.
vi.mock("content-collections", () => ({
  allPages: [
    {
      kind: "page",
      slug: "security",
      title: "Security",
      description: "How to report a security issue",
      _meta: { path: "security" },
    },
  ],
  allProjects: [
    {
      kind: "project",
      slug: "codex",
      title: "Test Project",
      description: "A test project",
      startDate: new Date("2024-01-01"),
      sortDate: new Date("2024-01-01"),
      _meta: { path: "codex" },
    },
  ],
  allBlogs: [
    {
      kind: "blog",
      slug: "tailwind-css-arbitrary-variants-guide",
      title: "Test Blog",
      description: "A test blog",
      date: new Date("2024-06-01"),
      _meta: { path: "tailwind-css-arbitrary-variants-guide" },
    },
  ],
}));

import { GET as getLlmsTxt } from "@/app/llms.txt/route";
import {
  BASE_URL,
  CONTACT_EMAIL,
  GITHUB_URL,
  LINKEDIN_URL,
} from "@/lib/constants";

import { getMarkdownPage, getMarkdownPaths } from "./markdown-pages";

const BLOG_SLUG = "tailwind-css-arbitrary-variants-guide";

const readContent = (...segments: string[]) =>
  readFileSync(join(process.cwd(), "content", ...segments), "utf8");

describe("getMarkdownPaths", () => {
  it("should list every page once", () => {
    const paths = getMarkdownPaths().map((path) => path.join("/"));

    expect([...paths].sort()).toEqual(
      [
        "blog",
        `blog/${BLOG_SLUG}`,
        "contact",
        "index",
        "project",
        "project/codex",
        "security",
      ].sort()
    );
  });
});

describe("getMarkdownPage", () => {
  it("should return the llms.txt text for the homepage", async () => {
    expect(await getMarkdownPage(["index"])).toBe(await getLlmsTxt().text());
  });

  it.each([
    [
      ["blog", BLOG_SLUG],
      ["blog", `${BLOG_SLUG}.mdx`],
    ],
    [
      ["project", "codex"],
      ["project", "codex.mdx"],
    ],
    [["security"], ["page", "security.mdx"]],
  ])("should return the source of %j unchanged", async (path, file) => {
    const source = readContent(...file);

    expect(source.endsWith("\n")).toBe(true);
    expect(await getMarkdownPage(path)).toBe(source);
  });

  it("should list the contact details", async () => {
    const markdown = await getMarkdownPage(["contact"]);

    expect(markdown).toContain("# Contact");
    expect(markdown).toContain(CONTACT_EMAIL);
    expect(markdown).toContain(GITHUB_URL);
    expect(markdown).toContain(LINKEDIN_URL);
    expect(markdown).not.toContain("—");
  });

  it("should list only the entries of the requested type", async () => {
    const markdown = await getMarkdownPage(["blog"]);

    expect(markdown).toContain("# Blog");
    expect(markdown).toContain(
      `- [Test Blog](${BASE_URL}/blog/${BLOG_SLUG}): A test blog\n`
    );
    expect(markdown).not.toContain("Test Project");
  });

  it.each([
    [[]],
    [["nope"]],
    [["blog", "nope"]],
    [["blog", "..", "package"]],
    [["constructor"]],
    [["project/codex"]],
  ])("should not return anything for %j", async (path) => {
    expect(await getMarkdownPage(path)).toBeUndefined();
  });
});
