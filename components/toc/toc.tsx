"use client";

import { CaretDownIcon } from "@/components/icons/caret-down";
import { Link } from "@/components/link";
import { useMediaQuery } from "@/hooks/use-media-query/use-media-query";
import type { TocItem } from "@/lib/content-utils/content-utils";
import { cn } from "@/lib/utils";
import { DesktopToc } from "./desktop-toc";
import { useToc } from "./use-toc";

interface TableOfContentsProps {
  tocItems: TocItem[];
}

export function TableOfContents({ tocItems }: TableOfContentsProps) {
  const {
    activeId,
    showScrollTop,
    isCollapsed,
    toggleCollapsed,
    handleClick,
    handleKeyDown,
    scrollToTop,
    linksRef,
  } = useToc(tocItems);
  const isDesktop = useMediaQuery("(min-width: 1350px)");

  if (tocItems.length === 0) {
    return null;
  }

  if (isDesktop) {
    return (
      <DesktopToc
        activeId={activeId}
        linksRef={linksRef}
        onLinkClick={handleClick}
        onLinkKeyDown={handleKeyDown}
        onScrollToTop={scrollToTop}
        showScrollTop={showScrollTop}
        tocItems={tocItems}
      />
    );
  }

  return (
    <nav
      aria-label="Table of contents"
      className="rounded-md border border-border bg-background-elevated/50 backdrop-blur-sm"
    >
      <button
        aria-controls="toc-content"
        aria-describedby="toc-description"
        aria-expanded={!isCollapsed}
        className={cn(
          "flex w-full cursor-pointer items-center justify-between rounded-md px-4 py-3 text-sm font-medium text-foreground",
          "hover:bg-background-muted/50"
        )}
        onClick={toggleCollapsed}
        type="button"
      >
        <span>On this page</span>
        <div
          aria-hidden="true"
          className={cn(
            "transition-transform duration-200 ease-[ease-out]",
            !isCollapsed && "rotate-180"
          )}
        >
          <CaretDownIcon className="size-4" />
        </div>
      </button>
      <span className="sr-only" id="toc-description">
        Toggle to {isCollapsed ? "show" : "hide"} table of contents with{" "}
        {tocItems.length} sections. Use arrow keys to navigate when expanded.
      </span>

      <div
        className="grid transition-[grid-template-rows,opacity,visibility] duration-200 ease-[ease-in-out]"
        id="toc-content"
        inert={isCollapsed}
        style={
          isCollapsed
            ? { gridTemplateRows: "0fr", opacity: 0, visibility: "hidden" }
            : { gridTemplateRows: "1fr" }
        }
      >
        <div className="min-h-0 overflow-hidden">
          <fieldset
            aria-label="Page sections - use arrow keys to navigate"
            className="p-2"
          >
            <ul className="my-0! list-none pl-0">
              {tocItems.map((item, index) => (
                <li className="my-0!" key={item.id}>
                  <Link
                    aria-current={activeId === item.id ? "location" : undefined}
                    aria-describedby={
                      activeId === item.id
                        ? `current-section-mobile-${index}`
                        : undefined
                    }
                    className={cn(
                      "block rounded-md px-3 py-1.5 text-sm text-foreground-muted",
                      "hover:text-foreground",
                      item.level === 3 ? "pl-7" : ""
                    )}
                    href={`#${item.id}`}
                    onClick={(e) => handleClick(e, item.id)}
                    onKeyDown={(e) => handleKeyDown(e, item.id, index)}
                    ref={(el) => {
                      linksRef.current[index] = el;
                    }}
                  >
                    <span className="line-clamp-2">{item.text}</span>
                    {activeId === item.id ? (
                      <span
                        className="sr-only"
                        id={`current-section-mobile-${index}`}
                      >
                        (current section)
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </fieldset>
        </div>
      </div>
    </nav>
  );
}
