import {
  allBlogs as rawBlogs,
  allPages as rawPages,
  allProjects as rawProjects,
} from "content-collections";

export type ContentType = "project" | "blog";

interface Meta {
  path: string;
}
type MdxBody = string;

export interface TocItem {
  id: string;
  level: number;
  text: string;
}

// content-collections doesn't correctly infer transform output types, so we
// declare the shape explicitly here. The `kind` field is added by each
// transform in content-collections.ts and discriminates the union.
export interface Project {
  _meta: Meta;
  body: MdxBody;
  content: string;
  description: string;
  duration: number;
  endDate?: Date;
  formattedEndDate: string;
  formattedStartDate: string;
  image?: string;
  isOngoing: boolean;
  kind: "project";
  readingTime: string;
  slug: string;
  sortDate: Date;
  startDate: Date;
  title: string;
  tocItems: TocItem[];
}

export interface Blog {
  _meta: Meta;
  body: MdxBody;
  content: string;
  date: Date;
  description: string;
  formattedDate: string;
  image?: string;
  kind: "blog";
  readingTime: string;
  slug: string;
  title: string;
  tocItems: TocItem[];
}

export interface Page {
  _meta: Meta;
  body: MdxBody;
  content: string;
  description: string;
  kind: "page";
  readingTime: string;
  slug: string;
  title: string;
  tocItems: TocItem[];
}

export type ContentItem = Project | Blog;

export const allProjects = rawProjects as unknown as Project[];
export const allBlogs = rawBlogs as unknown as Blog[];
export const allPages = rawPages as unknown as Page[];

export const contentConfig = {
  project: {
    title: "Project",
    description: "Professional and personal projects I have worked on.",
    collection: allProjects,
    label: "Project",
    pluralLabel: "Projects",
  },
  blog: {
    title: "Blog",
    description: "My thoughts, ideas, and experiences.",
    collection: allBlogs,
    label: "Article",
    pluralLabel: "Articles",
  },
} as const;

export const isValidContentType = (type: string): type is ContentType =>
  type === "project" || type === "blog";

export function getCollection(type: "project"): Project[];
export function getCollection(type: "blog"): Blog[];
export function getCollection(type: ContentType): ContentItem[];
export function getCollection(type: ContentType): ContentItem[] {
  return contentConfig[type].collection;
}

export const getAllContent = (): ContentItem[] => [...allProjects, ...allBlogs];

const getRelevantDate = (item: ContentItem): Date =>
  item.kind === "blog" ? item.date : item.startDate;

export const getRecentContent = (limit = 5): ContentItem[] =>
  getAllContent()
    .sort((a, b) => getRelevantDate(b).getTime() - getRelevantDate(a).getTime())
    .slice(0, limit);

export const getRelatedContent = (
  currentSlug: string,
  currentType: ContentType,
  limit = 3
): ContentItem[] =>
  getAllContent()
    .filter((item) => !(item.slug === currentSlug && item.kind === currentType))
    .filter((item) => item.kind === currentType)
    .sort((a, b) => getRelevantDate(b).getTime() - getRelevantDate(a).getTime())
    .slice(0, limit);

export const getContentByYear = (
  type?: ContentType
): Record<number, ContentItem[]> => {
  const content: ContentItem[] = type ? getCollection(type) : getAllContent();

  return content
    .sort((a, b) => getRelevantDate(b).getTime() - getRelevantDate(a).getTime())
    .reduce<Record<number, ContentItem[]>>((acc, post) => {
      const year = getRelevantDate(post).getUTCFullYear();
      if (!acc[year]) {
        acc[year] = [];
      }
      acc[year].push(post);
      return acc;
    }, {});
};

export const searchContent = (
  query: string,
  type?: ContentType
): ContentItem[] => {
  const content: ContentItem[] = type ? getCollection(type) : getAllContent();
  const searchTerm = query.toLowerCase();

  return content.filter(
    (item) =>
      item.title.toLowerCase().includes(searchTerm) ||
      item.description.toLowerCase().includes(searchTerm)
  );
};

export const getContentStats = () => ({
  projects: allProjects.length,
  blogs: allBlogs.length,
  total: allProjects.length + allBlogs.length,
});
