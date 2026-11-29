// @vitest-environment node
import {
  unstable_getResponseFromNextConfig as getResponseFromNextConfig,
  getRewrittenUrl,
} from "next/experimental/testing/server";
import { describe, expect, it } from "vitest";

import {
  MARKDOWN_NEGOTIATION_REWRITES,
  MARKDOWN_SUFFIX_REWRITES,
  MARKDOWN_VARY_HEADERS,
} from "./markdown-rewrites";

const ORIGIN = "https://dulapahv.dev";
const MARKDOWN = "text/markdown";
const CHROME =
  "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7";

const request = (
  path: string,
  accept?: string,
  afterFiles = MARKDOWN_SUFFIX_REWRITES
) =>
  getResponseFromNextConfig({
    url: `${ORIGIN}${path}`,
    headers: accept ? { accept } : {},
    nextConfig: {
      headers: () => Promise.resolve(MARKDOWN_VARY_HEADERS),
      rewrites: () =>
        Promise.resolve({
          beforeFiles: MARKDOWN_NEGOTIATION_REWRITES,
          afterFiles,
          fallback: [],
        }),
    },
  });

const rewrite = async (...args: Parameters<typeof request>) =>
  getRewrittenUrl(await request(...args))?.replace(ORIGIN, "") ?? null;

describe("Markdown URLs", () => {
  it.each([
    ["/.md", "index"],
    ["/.mdx", "index"],
    ["/index.md", "index"],
    ["/index.mdx", "index"],
    ["/contact.md", "contact"],
    ["/contact.mdx", "contact"],
    ["/contact/index.md", "contact"],
    ["/contact/.md", "contact"],
    ["/security.mdx", "security"],
    ["/blog.md", "blog"],
    ["/project/index.mdx", "project"],
    ["/project/codex.md", "project/codex"],
    ["/project/codex.mdx", "project/codex"],
    ["/project/codex/index.md", "project/codex"],
    ["/project/codex/.md", "project/codex"],
    ["/project/codex/.mdx", "project/codex"],
  ])("should serve %s in the requested format", async (url, page) => {
    expect(await rewrite(url)).toBe(`/page-source/plain/${page}`);
    expect(await rewrite(url, CHROME)).toBe(`/page-source/plain/${page}`);
    expect(await rewrite(url, MARKDOWN)).toBe(`/page-source/markdown/${page}`);
  });
});

describe("Markdown negotiation", () => {
  const pages = [
    ["/", "index"],
    ["/contact", "contact"],
    ["/security", "security"],
    ["/blog", "blog"],
    ["/project", "project"],
    ["/blog/some-post", "blog/some-post"],
    ["/project/codex", "project/codex"],
  ];

  it.each(pages)("should only rewrite %s when asked", async (url, page) => {
    expect(await rewrite(url)).toBeNull();
    expect(await rewrite(url, CHROME)).toBeNull();
    expect(await rewrite(url, MARKDOWN)).toBe(`/page-source/markdown/${page}`);
  });

  it.each(pages)("should not rewrite the result for %s again", async (url) => {
    const destination = await rewrite(url, MARKDOWN, []);

    expect(destination).not.toBeNull();
    expect(await rewrite(destination as string, MARKDOWN, [])).toBeNull();
  });

  it.each([
    "text/markdown",
    "text/markdown, text/html, */*",
    "text/html, text/markdown",
    "text/html,text/markdown",
    "text/markdown;q=1.0, text/html;q=0.7",
    "text/markdown; q=1, */*;q=0.1",
    "text/markdown; charset=utf-8",
  ])("should return Markdown for %j", async (accept) => {
    expect(await rewrite("/contact", accept)).toBe(
      "/page-source/markdown/contact"
    );
  });

  it.each([
    "*/*",
    "text/*",
    "text/html",
    "text/html, text/markdown;q=0.7",
    "text/html, text/markdown; q=0.7, */*;q=0.1",
    "text/markdown;q=0",
    "text/markdownx",
    "x-text/markdown",
    CHROME,
  ])("should return HTML for %j", async (accept) => {
    expect(await rewrite("/contact", accept)).toBeNull();
  });
});

describe("other requests", () => {
  it.each([
    "/og",
    "/chat",
    "/llms.txt",
    "/robots.txt",
    "/project/codex/cover.png",
    "/_next/static/chunks/a.js",
    "/unknown",
    "/contact.mdx5",
    "/.mdx5",
    "/.md/x",
  ])("should not rewrite %s", async (url) => {
    expect(await rewrite(url)).toBeNull();
    expect(await rewrite(url, MARKDOWN)).toBeNull();
  });

  it("should send Vary: Accept only with negotiated pages", async () => {
    const vary = async (url: string, accept?: string) =>
      (await request(url, accept)).headers.get("Vary");

    expect(await vary("/", MARKDOWN)).toBe("Accept");
    expect(await vary("/blog/some-post", MARKDOWN)).toBe("Accept");
    expect(await vary("/")).toBeNull();
    expect(await vary("/blog/some-post", CHROME)).toBeNull();
    expect(await vary("/llms.txt", MARKDOWN)).toBeNull();
  });
});
