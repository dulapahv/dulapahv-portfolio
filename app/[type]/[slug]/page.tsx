import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import Zoom from "react-medium-image-zoom";
import { Breadcrumb } from "@/components/breadcrumb";
import { JsonLd } from "@/components/json-ld";
import { Mdx } from "@/components/mdx";
import { TableOfContents } from "@/components/toc/toc";
import type {
  ContentItem,
  ContentType,
} from "@/lib/content-utils/content-utils";
import {
  contentConfig,
  getCollection,
  isValidContentType,
} from "@/lib/content-utils/content-utils";
import { formatISODateRange, formatLongDate, toISODate } from "@/lib/date";
import {
  createBlogPostingSchema,
  createProjectSchema,
} from "@/lib/json-ld/json-ld";
import { createMetadata } from "@/lib/metadata";
import { ShareButtons } from "./components/share/share";

function getContentMeta(page: ContentItem) {
  if (page.kind === "project") {
    const startDate = formatLongDate(page.startDate);
    const endDate = page.endDate ? formatLongDate(page.endDate) : "Ongoing";

    return {
      dateInfo: `${startDate} - ${endDate}`,
      dateTimeValue: formatISODateRange(page.startDate, page.endDate),
      dateLabel: "Duration:",
      dateSrLabel: "Duration:",
      imageAlt: `Cover image for ${page.title} project`,
      schema: createProjectSchema({
        title: page.title,
        description: page.description,
        startDate: page.startDate,
        endDate: page.endDate,
        slug: page.slug,
        image: page.image,
      }),
    };
  }

  return {
    dateInfo: formatLongDate(page.date),
    dateTimeValue: toISODate(page.date),
    dateLabel: "Published on",
    dateSrLabel: "Publication date:",
    imageAlt: `Cover image for blog post: ${page.title}`,
    schema: createBlogPostingSchema({
      title: page.title,
      description: page.description,
      date: page.date,
      slug: page.slug,
      readingTime: page.readingTime,
      image: page.image,
    }),
  };
}

export const generateMetadata = async ({
  params,
}: PageProps<"/[type]/[slug]">): Promise<Metadata> => {
  const { type, slug } = await params;

  if (!isValidContentType(type)) {
    return {};
  }

  const collection = getCollection(type);
  const page = collection.find((p) => p._meta.path === slug);

  if (!page) {
    return {};
  }

  return createMetadata({
    title: page.title,
    description: page.description,
  });
};

export const generateStaticParams = (): { type: string; slug: string }[] => {
  const types: ContentType[] = ["project", "blog"];

  return types.flatMap((type) =>
    getCollection(type).map((page) => ({
      type,
      slug: page._meta.path,
    }))
  );
};

// Unknown slugs (and two-segment probes like /api/info) get the prebuilt 404
// instead of an on-demand render on the Worker.
export const dynamicParams = false;

export default async function ContentPage({
  params,
}: PageProps<"/[type]/[slug]">) {
  const { type, slug } = await params;

  if (!isValidContentType(type)) {
    notFound();
  }

  const collection = getCollection(type);
  const page = collection.find((p) => p._meta.path === slug);

  if (!page) {
    notFound();
  }

  const { label } = contentConfig[type];
  const { dateInfo, dateTimeValue, dateLabel, dateSrLabel, imageAlt, schema } =
    getContentMeta(page);

  return (
    <>
      <JsonLd schemas={[schema]} />
      <div className="mx-auto max-w-3xl space-y-4">
        <Breadcrumb lastLabel={page.title} pathname={`/${type}/${slug}`} />
      </div>
      <ViewTransition enter="fade-lift" exit="fade-lift">
        <main className="mx-auto max-w-3xl space-y-4">
          <header className="space-y-2">
            <div>
              <h1 className="text-2xl font-semibold">{page.title}</h1>
              {page.description ? (
                <p className="text-foreground-muted" role="doc-subtitle">
                  {page.description}
                </p>
              ) : null}
            </div>
            <div className="space-y-1 text-sm text-foreground-muted">
              <div className="flex flex-wrap items-center gap-2">
                <span className="sr-only">Content type:</span>
                <span className="inline-block">{label}</span>
                <span aria-hidden="true" className="text-foreground-subtle">
                  |
                </span>
                <div className="flex gap-1">
                  <span className="sr-only">{dateSrLabel}</span>
                  <span aria-hidden="true">{dateLabel}</span>
                  <time dateTime={dateTimeValue}>{dateInfo}</time>
                </div>
              </div>
              {page.readingTime ? (
                <p>
                  <span className="sr-only">Reading time:</span>
                  {page.readingTime}
                </p>
              ) : null}
            </div>
            <ShareButtons
              page={{
                title: page.title,
                description: page.description,
                type,
              }}
            />
          </header>

          <TableOfContents tocItems={page.tocItems} />

          {page.image ? (
            <figure
              aria-labelledby="cover-image-caption"
              className="relative"
              role="img"
            >
              <ViewTransition
                name={`cover-${type}-${slug}`}
                share="cover-morph"
              >
                <div className="relative rounded-md bg-background-muted/30">
                  {/* Deliberately mirrors the listing thumbnail's sizes and
                   * quality so it resolves to the exact srcset candidate
                   * /[type] already fetched. Being a cache hit, it paints on
                   * the first frame and gives the cover-morph snapshot real
                   * pixels to animate while the full-resolution image above
                   * is still in flight. */}
                  <Image
                    alt=""
                    aria-hidden="true"
                    className="rounded-md object-cover"
                    fill
                    quality={50}
                    sizes="150px"
                    src={page.image}
                  />
                  <Zoom
                    classDialog='[&_[data-rmiz-modal-overlay="visible"]]:!bg-background/40 [&_[data-rmiz-modal-overlay="visible"]]:backdrop-blur-sm'
                    wrapElement="span"
                    zoomMargin={12}
                  >
                    <Image
                      alt={imageAlt}
                      className="relative overflow-hidden rounded-md border border-border"
                      height={630}
                      loading="eager"
                      quality={75}
                      sizes="(min-width: 768px) 768px, 100vw"
                      src={page.image}
                      width={1200}
                    />
                  </Zoom>
                </div>
              </ViewTransition>
              <figcaption className="sr-only" id="cover-image-caption">
                {imageAlt}
              </figcaption>
            </figure>
          ) : null}

          <Mdx code={page.body} />
        </main>
      </ViewTransition>
    </>
  );
}
