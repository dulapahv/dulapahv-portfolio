import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { Breadcrumb } from "@/components/breadcrumb";
import { CaretRightIcon } from "@/components/icons/caret-right";
import { LinkIcon } from "@/components/icons/link";
import { JsonLd } from "@/components/json-ld";
import { Link } from "@/components/link";
import type {
  ContentItem,
  ContentType,
} from "@/lib/content-utils/content-utils";
import {
  contentConfig,
  getContentByYear,
  isValidContentType,
} from "@/lib/content-utils/content-utils";
import { formatMonthYear, formatShortDate, toISODate } from "@/lib/date";
import { collectionSchema } from "@/lib/json-ld/json-ld";
import { createMetadata } from "@/lib/metadata";
import { cn } from "@/lib/utils";

export const generateMetadata = async ({
  params,
}: PageProps<"/[type]">): Promise<Metadata> => {
  const { type } = await params;

  if (!isValidContentType(type)) {
    return {};
  }

  const config = contentConfig[type];

  return createMetadata({
    title: config.title,
    description: config.description,
  });
};

export const generateStaticParams = (): { type: ContentType }[] => [
  { type: "project" },
  { type: "blog" },
];

// Anything outside generateStaticParams gets the prebuilt 404 instead of an
// on-demand render, so scanner probes like /env.json can't burn Worker CPU.
export const dynamicParams = false;

export default async function TypeListingPage({
  params,
}: PageProps<"/[type]">) {
  const { type } = await params;

  if (!isValidContentType(type)) {
    notFound();
  }

  const config = contentConfig[type];
  const { title, description } = config;
  const contentByYear = getContentByYear(type);
  const hasContent = Object.keys(contentByYear).length > 0;

  const formatDateRange = (post: ContentItem): string => {
    if (post.kind === "blog") {
      return formatShortDate(post.date);
    }
    const startDate = formatMonthYear(post.startDate);
    const endDate = post.endDate ? formatMonthYear(post.endDate) : "Present";
    return `${startDate} - ${endDate}`;
  };

  const getISODateString = (post: ContentItem): string =>
    toISODate(post.kind === "blog" ? post.date : post.startDate);

  return (
    <>
      <JsonLd schemas={[collectionSchema(type, { title, description })]} />
      <div className="mx-auto max-w-3xl space-y-4">
        <Breadcrumb lastLabel={title} pathname={`/${type}`} />
      </div>
      <ViewTransition enter="fade-lift" exit="fade-lift">
        <main className="mx-auto max-w-3xl space-y-4">
          <header className="gap-0">
            <h1 className="text-lg font-medium">{title}</h1>
            <p className="text-foreground-muted">{description}</p>
          </header>

          {hasContent ? (
            <section aria-label={`${title} by year`}>
              {Object.entries(contentByYear)
                .sort(([a], [b]) => Number(b) - Number(a))
                .map(([year, posts]) => (
                  <section
                    aria-labelledby={year}
                    className="mb-8 divide-y divide-dashed divide-mirai-red"
                    key={year}
                  >
                    <h2 className="mb-2 font-normal text-mirai-red" id={year}>
                      <a
                        aria-label={`Jump to ${year} section`}
                        className={cn(
                          "group relative rounded-sm underline-offset-2",
                          "hover:underline"
                        )}
                        href={`#${year}`}
                      >
                        <LinkIcon
                          aria-hidden="true"
                          className={cn(
                            "absolute top-1/2 -left-4.5 size-3.5 -translate-y-1/2 opacity-0",
                            "group-hover:opacity-100 group-focus:opacity-100"
                          )}
                        />
                        <span>{year}</span>
                      </a>
                    </h2>
                    <ul
                      aria-label={`${type} from ${year}`}
                      className="grid gap-6"
                    >
                      {posts.map((post) => {
                        const dateTime = getISODateString(post);

                        return (
                          <li key={post._meta.path}>
                            <Link
                              aria-label={`Read ${post.title}: ${post.description}`}
                              className="group -m-2 flex items-center justify-between gap-2 rounded-md p-2"
                              href={`/${type}/${post.slug}`}
                            >
                              <div className="flex gap-4">
                                {post.image ? (
                                  <ViewTransition
                                    name={`cover-${type}-${post.slug}`}
                                    share="cover-morph"
                                  >
                                    <div className="relative mt-1.5 aspect-square h-20 shrink-0 overflow-hidden rounded-md sm:aspect-video">
                                      <Image
                                        alt={post.title}
                                        className="object-cover"
                                        fill
                                        quality={50}
                                        sizes="150px"
                                        src={post.image}
                                      />
                                    </div>
                                  </ViewTransition>
                                ) : null}
                                <div className="flex flex-col gap-1">
                                  <h3 className="text-lg font-medium group-hover:text-mirai-red">
                                    {post.title}
                                  </h3>
                                  <p className="text-foreground-lighter line-clamp-2 text-sm">
                                    {post.description}
                                  </p>
                                  <time
                                    className="text-foreground-lighter text-xs"
                                    dateTime={dateTime}
                                  >
                                    {formatDateRange(post)}
                                  </time>
                                </div>
                              </div>
                              <CaretRightIcon
                                aria-hidden="true"
                                className={cn(
                                  "size-4.5 shrink-0 transition-transform",
                                  "group-hover:translate-x-1 group-focus:translate-x-1"
                                )}
                              />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}
            </section>
          ) : (
            <section
              aria-label="No content available"
              className="mt-8 py-12 text-center"
            >
              <p className="text-foreground-muted">No content available yet.</p>
            </section>
          )}
        </main>
      </ViewTransition>
    </>
  );
}
