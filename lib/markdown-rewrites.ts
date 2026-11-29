import type { NextConfig } from "next";

type HeaderRules = Awaited<ReturnType<NonNullable<NextConfig["headers"]>>>;
type RewriteRules = Extract<
  Awaited<ReturnType<NonNullable<NextConfig["rewrites"]>>>,
  unknown[]
>;

// Ignores text/markdown with a q below 1, so "text/html, text/markdown;q=0.7"
// still gets HTML.
const PREFERS_MARKDOWN: NonNullable<RewriteRules[number]["has"]> = [
  {
    type: "header",
    key: "accept",
    value: "(?:.*,)?\\s*text/markdown\\s*(?:,.*|;(?!\\s*q=0).*)?",
  },
];

// Later beforeFiles rules also see the rewritten path, so these must not match
// it. Slugs exclude dots to leave /blog/post.mdx to MARKDOWN_URLS.
const NEGOTIATED_PAGES = [
  { source: "/", page: "index" },
  { source: "/:page(contact|security|blog|project)", page: ":page" },
  { source: "/:type(blog|project)/:slug([^/.]+)", page: ":type/:slug" },
];

// Use in afterFiles, which skips static routes such as /auth.md. In production,
// Cloudflare rewrites /page/.md to /page/index.md because the WAF blocks "/.".
const MARKDOWN_URLS = [
  { source: "/.:extension(md|mdx)", page: "index" },
  { source: "/:path+/.:extension(md|mdx)", page: ":path+" },
  { source: "/:path+/index.:extension(md|mdx)", page: ":path+" },
  { source: "/:path+.:extension(md|mdx)", page: ":path+" },
];

export const MARKDOWN_NEGOTIATION_REWRITES: RewriteRules = NEGOTIATED_PAGES.map(
  ({ source, page }) => ({
    source,
    has: PREFERS_MARKDOWN,
    destination: `/page-source/markdown/${page}`,
  })
);

export const MARKDOWN_SUFFIX_REWRITES: RewriteRules = [
  ...MARKDOWN_URLS.map(({ source, page }) => ({
    source,
    has: PREFERS_MARKDOWN,
    destination: `/page-source/markdown/${page}`,
  })),
  ...MARKDOWN_URLS.map(({ source, page }) => ({
    source,
    destination: `/page-source/plain/${page}`,
  })),
];

// Not set in the route because OpenNext replaces Vary on cached responses.
export const MARKDOWN_VARY_HEADERS: HeaderRules = NEGOTIATED_PAGES.map(
  ({ source }) => ({
    source,
    has: PREFERS_MARKDOWN,
    headers: [{ key: "Vary", value: "Accept" }],
  })
);
