import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/markdown-pages", () => ({
  getMarkdownPaths: () => [["index"], ["blog", "post"]],
  getMarkdownPage: (path: string[]) =>
    Promise.resolve(
      path.join("/") === "blog/post" ? "---\ntitle: Post\n---\n" : undefined
    ),
}));

import { dynamic, dynamicParams, GET, generateStaticParams } from "./route";

const get = (format: string, path: string[]) =>
  GET(new Request("http://localhost"), {
    params: Promise.resolve({ format, path }),
  });

describe("page-source route", () => {
  it("should only serve prebuilt pages", () => {
    expect(dynamic).toBe("force-static");
    expect(dynamicParams).toBe(false);
    expect(generateStaticParams()).toEqual([
      { format: "plain", path: ["index"] },
      { format: "plain", path: ["blog", "post"] },
      { format: "markdown", path: ["index"] },
      { format: "markdown", path: ["blog", "post"] },
    ]);
  });

  it.each([
    ["plain", "text/plain; charset=utf-8"],
    ["markdown", "text/markdown; charset=utf-8"],
  ])("should serve %s pages unchanged as %s", async (format, contentType) => {
    const response = await get(format, ["blog", "post"]);

    expect(response.headers.get("Content-Type")).toBe(contentType);
    expect(await response.text()).toBe("---\ntitle: Post\n---\n");
  });

  it.each([
    ["plain", ["nope"]],
    ["html", ["blog", "post"]],
    ["constructor", ["blog", "post"]],
  ])("should return a 404 for %s %j", async (format, path) => {
    expect((await get(format, path)).status).toBe(404);
  });
});
