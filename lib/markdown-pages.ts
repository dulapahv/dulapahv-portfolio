import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { CONTACT_EMAIL, GITHUB_URL, LINKEDIN_URL } from "@/lib/constants";
import type { ContentType } from "@/lib/content-utils/content-utils";
import {
  allPages,
  contentConfig,
  getCollection,
} from "@/lib/content-utils/content-utils";
import {
  formatContentLinks,
  getPortfolioSummary,
} from "@/lib/portfolio-summary";

interface MarkdownPage {
  path: string[];
  render: () => string | Promise<string>;
}

const CONTENT_TYPES: ContentType[] = ["blog", "project"];

const CONTACT_MARKDOWN = `# Contact

Say hi, discuss future projects or job opportunities.

- Email: ${CONTACT_EMAIL}
- GitHub: ${GITHUB_URL}
- LinkedIn: ${LINKEDIN_URL}
`;

// Keeps the frontmatter, which the collection's `content` drops. Build time
// only: the Worker has no content folder.
const readSource = (directory: string, slug: string): Promise<string> =>
  readFile(join(process.cwd(), "content", directory, `${slug}.mdx`), "utf8");

const renderListing = (type: ContentType): string => {
  const { title, description } = contentConfig[type];
  return `# ${title}\n\n${description}\n\n${formatContentLinks(type)}`;
};

const getMarkdownPages = (): MarkdownPage[] => [
  { path: ["index"], render: getPortfolioSummary },
  { path: ["contact"], render: () => CONTACT_MARKDOWN },
  ...allPages.map(({ _meta }) => ({
    path: [_meta.path],
    render: () => readSource("page", _meta.path),
  })),
  ...CONTENT_TYPES.flatMap((type) => [
    { path: [type], render: () => renderListing(type) },
    ...getCollection(type).map(({ _meta }) => ({
      path: [type, _meta.path],
      render: () => readSource(type, _meta.path),
    })),
  ]),
];

export const getMarkdownPaths = (): string[][] =>
  getMarkdownPages().map(({ path }) => path);

export async function getMarkdownPage(
  path: string[]
): Promise<string | undefined> {
  const page = getMarkdownPages().find(
    (candidate) =>
      candidate.path.length === path.length &&
      candidate.path.every((segment, index) => segment === path[index])
  );
  return await page?.render();
}
