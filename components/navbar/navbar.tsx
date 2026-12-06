"use client";

import { usePathname } from "next/navigation";
import type { KeyboardEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpenTextIcon } from "@/components/icons/book-open-text";
import { HouseIcon } from "@/components/icons/house";
import { ShapesIcon } from "@/components/icons/shapes";
import { UserIcon } from "@/components/icons/user";

import { Link } from "@/components/link";
import { cn } from "@/lib/utils";

const navbarItems = [
  {
    name: "Home",
    icon: <HouseIcon className="size-4.5 sm:size-5" />,
    link: "/",
  },
  {
    name: "Project",
    icon: <ShapesIcon className="size-4.5 sm:size-5" />,
    link: "/project",
  },
  {
    name: "Blog",
    icon: <BookOpenTextIcon className="size-4.5 sm:size-5" />,
    link: "/blog",
  },
  {
    name: "Contact",
    icon: <UserIcon className="size-4.5 sm:size-5" />,
    link: "/contact",
  },
];

export function Navbar() {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef(new Map<string, HTMLAnchorElement>());
  const [indicator, setIndicator] = useState<{
    left: number;
    width: number;
    top: number;
  } | null>(null);

  const isActive = (link: string) => {
    if (link === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(link);
  };

  const activeLink = navbarItems.find((item) => isActive(item.link))?.link;

  const updateIndicator = useCallback(() => {
    if (!activeLink) {
      setIndicator(null);
      return;
    }
    const linkEl = linkRefs.current.get(activeLink);
    if (!linkEl?.offsetParent) {
      return;
    }

    const parent = linkEl.offsetParent as HTMLElement;
    setIndicator({
      left: parent.offsetLeft + linkEl.offsetLeft,
      width: linkEl.offsetWidth,
      top: parent.offsetTop + linkEl.offsetTop + linkEl.offsetHeight - 2,
    });
  }, [activeLink]);

  useEffect(() => {
    updateIndicator();
    window.addEventListener("resize", updateIndicator);
    document.fonts?.ready.then(updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [updateIndicator]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!navRef.current) {
      return;
    }

    const links = navRef.current.querySelectorAll("a");
    const currentIndex = Array.from(links).indexOf(
      document.activeElement as HTMLAnchorElement
    );

    let newIndex = currentIndex;

    switch (event.key) {
      case "ArrowLeft":
      case "ArrowUp":
        event.preventDefault();
        newIndex = currentIndex > 0 ? currentIndex - 1 : links.length - 1;
        break;
      case "ArrowRight":
      case "ArrowDown":
        event.preventDefault();
        newIndex = currentIndex < links.length - 1 ? currentIndex + 1 : 0;
        break;
      case "Home":
        event.preventDefault();
        newIndex = 0;
        break;
      case "End":
        event.preventDefault();
        newIndex = links.length - 1;
        break;
      default:
        return;
    }

    links[newIndex]?.focus();
  };

  return (
    <nav
      aria-label="Main navigation"
      className="fixed right-1/2 bottom-4 z-50 flex translate-x-1/2 animate-navbar-enter items-center gap-x-6 rounded-full border border-border bg-background-elevated/80 px-3 py-2 font-archivo text-foreground-subtle shadow-lg backdrop-blur-xl *:translate-y-0.5 sm:px-4"
      data-destructible
      ref={navRef}
    >
      {navbarItems.map((item, index) => {
        const active = isActive(item.link);

        return (
          <div
            className="relative animate-navbar-item-enter"
            key={item.link}
            style={{ animationDelay: `${200 + index * 100}ms` }}
          >
            <Link
              aria-current={active ? "page" : undefined}
              aria-label={`${item.name}${active ? ", current page" : ""}`}
              className={cn(
                "relative flex gap-2 pb-1",
                active ? "text-mirai-red" : "hover:text-foreground-muted"
              )}
              href={item.link}
              onKeyDown={handleKeyDown}
              ref={(el) => {
                if (el) {
                  linkRefs.current.set(item.link, el);
                }
              }}
            >
              <span aria-hidden="true">{item.icon}</span>
              <span className="hidden text-sm font-medium sm:block">
                {item.name}
              </span>

              {active ? <span className="sr-only">(current page)</span> : null}
            </Link>
          </div>
        );
      })}

      {indicator ? (
        <div
          className="pointer-events-none absolute h-0.5 rounded-full bg-mirai-red transition-[left,width] duration-500 ease-spring-indicator"
          style={{
            top: indicator.top,
            left: indicator.left,
            width: indicator.width,
          }}
        />
      ) : null}

      <div aria-live="polite" className="sr-only">
        Use arrow keys to navigate between menu items
      </div>
    </nav>
  );
}
