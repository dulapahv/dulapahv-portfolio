import { getMarkdownPage, getMarkdownPaths } from "@/lib/markdown-pages";

export const dynamic = "force-static";
export const dynamicParams = false;

// Both are prebuilt because a cached response can't change its content type.
// text/plain is for browsers, so the page opens in a tab.
const CONTENT_TYPES = new Map([
  ["plain", "text/plain; charset=utf-8"],
  ["markdown", "text/markdown; charset=utf-8"],
]);

export const generateStaticParams = (): { format: string; path: string[] }[] =>
  [...CONTENT_TYPES.keys()].flatMap((format) =>
    getMarkdownPaths().map((path) => ({ format, path }))
  );

export async function GET(
  _request: Request,
  { params }: RouteContext<"/page-source/[format]/[...path]">
) {
  const { format, path } = await params;
  const contentType = CONTENT_TYPES.get(format);
  const markdown = await getMarkdownPage(path);

  // Not notFound(): importing next/navigation adds 33 KB to the Worker.
  if (!contentType || markdown === undefined) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(markdown, { headers: { "Content-Type": contentType } });
}
