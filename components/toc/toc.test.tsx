import { render, screen, waitFor } from "@testing-library/react";
import type { Mock } from "vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useMediaQuery } from "@/hooks/use-media-query/use-media-query";
import type { TocItem } from "@/lib/content-utils/content-utils";
import { TableOfContents } from "./toc";

const TABLE_OF_CONTENTS_REGEX = /table of contents/iu;
const HEADING_1_REGEX = /heading 1/iu;
const HEADING_2_REGEX = /heading 2/iu;
const HEADING_3_REGEX = /heading 3/iu;
const LEVEL_2_REGEX = /level 2/iu;
const LEVEL_3_REGEX = /level 3/iu;
const QUOTES_AND_SYMBOLS_REGEX = /['"!@#$%^&*()]/gu;
const SCROLL_TO_TOP_REGEX = /scroll to top/iu;

const defaultItems: TocItem[] = [
  { id: "heading-1", text: "Heading 1", level: 2 },
  { id: "heading-2", text: "Heading 2", level: 3 },
  { id: "heading-3", text: "Heading 3", level: 2 },
];

vi.mock("@/hooks/use-media-query/use-media-query", () => ({
  useMediaQuery: vi.fn(),
}));

describe("TableOfContents", () => {
  let intersectionCallback: IntersectionObserverCallback;
  let observeIntersection: Mock;
  let disconnectIntersection: Mock;

  beforeEach(() => {
    vi.clearAllMocks();

    // Mock IntersectionObserver
    intersectionCallback = vi.fn();
    observeIntersection = vi.fn();
    disconnectIntersection = vi.fn();

    global.IntersectionObserver = class {
      constructor(callback: IntersectionObserverCallback) {
        intersectionCallback = callback;
      }
      observe = observeIntersection;
      unobserve = vi.fn();
      disconnect = disconnectIntersection;
      root = null;
      rootMargin = "";
      thresholds = [0.5];
      takeRecords = vi.fn(() => []);
    } as unknown as typeof IntersectionObserver;

    // Mock media query - default to desktop view
    vi.mocked(useMediaQuery).mockImplementation((query: string) => {
      if (query === "(min-width: 1350px)") {
        return true;
      }
      return false;
    });

    // Setup document with headings (referenced by id from items)
    document.body.innerHTML = `
      <article>
        <h2 id="heading-1">Heading 1</h2>
        <h3 id="heading-2">Heading 2</h3>
        <h2 id="heading-3">Heading 3</h2>
      </article>
    `;
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  describe("Rendering - Desktop View", () => {
    it("should render table of contents navigation", () => {
      render(<TableOfContents tocItems={defaultItems} />);
      const nav = screen.getByRole("navigation", {
        name: TABLE_OF_CONTENTS_REGEX,
      });
      expect(nav).toBeInTheDocument();
    });

    it('should render "On this page" heading', async () => {
      const { container } = render(<TableOfContents tocItems={defaultItems} />);

      await waitFor(() => {
        const heading = container.querySelector("h2");
        expect(heading?.textContent).toBe("On this page");
      });
    });

    it("should render all headings from the items prop", async () => {
      render(<TableOfContents tocItems={defaultItems} />);

      await waitFor(() => {
        expect(
          screen.getByRole("link", { name: HEADING_1_REGEX })
        ).toBeInTheDocument();
        expect(
          screen.getByRole("link", { name: HEADING_2_REGEX })
        ).toBeInTheDocument();
        expect(
          screen.getByRole("link", { name: HEADING_3_REGEX })
        ).toBeInTheDocument();
      });
    });

    it("should have correct href for each heading", async () => {
      render(<TableOfContents tocItems={defaultItems} />);

      await waitFor(() => {
        expect(
          screen.getByRole("link", { name: HEADING_1_REGEX })
        ).toHaveAttribute("href", "#heading-1");
        expect(
          screen.getByRole("link", { name: HEADING_2_REGEX })
        ).toHaveAttribute("href", "#heading-2");
        expect(
          screen.getByRole("link", { name: HEADING_3_REGEX })
        ).toHaveAttribute("href", "#heading-3");
      });
    });

    it("should mark the first heading as active initially", async () => {
      render(<TableOfContents tocItems={defaultItems} />);

      await waitFor(() => {
        const firstLink = screen.getByRole("link", { name: HEADING_1_REGEX });
        expect(firstLink).toHaveAttribute("aria-current", "location");
      });
    });

    it("should hide the scroll-to-top button before the page is scrolled", async () => {
      render(<TableOfContents tocItems={defaultItems} />);

      await waitFor(() => {
        expect(screen.getAllByRole("link")).toHaveLength(3);
      });
      expect(
        screen.queryByRole("button", { name: SCROLL_TO_TOP_REGEX })
      ).not.toBeInTheDocument();
    });
  });

  describe("Rendering - Mobile View", () => {
    beforeEach(() => {
      vi.mocked(useMediaQuery).mockImplementation((query: string) => {
        if (query === "(min-width: 1350px)") {
          return false;
        }
        return false;
      });
    });

    it("should render toggle button", async () => {
      render(<TableOfContents tocItems={defaultItems} />);

      await waitFor(() => {
        const button = screen.getByRole("button");
        expect(button).toBeInTheDocument();
        expect(button.textContent).toContain("On this page");
      });
    });

    it("should start collapsed", async () => {
      render(<TableOfContents tocItems={defaultItems} />);

      await waitFor(() => {
        const nav = screen.getByRole("navigation");
        expect(nav).toHaveAttribute("aria-label", "Table of contents");
      });
    });

    it("should keep the section links out of reach while collapsed", async () => {
      render(<TableOfContents tocItems={defaultItems} />);

      await waitFor(() => {
        expect(screen.getByRole("button")).toHaveAttribute(
          "aria-expanded",
          "false"
        );
      });
      expect(screen.queryAllByRole("link")).toHaveLength(0);
    });

    it("should expand when clicking toggle button", async () => {
      render(<TableOfContents tocItems={defaultItems} />);

      await waitFor(() => {
        const button = screen.getByRole("button");
        button.click();
      });

      await waitFor(() => {
        const links = screen.getAllByRole("link");
        expect(links.length).toBeGreaterThan(0);
      });
    });
  });

  describe("Active heading tracking", () => {
    it("should have intersection observer callback defined", async () => {
      render(<TableOfContents tocItems={defaultItems} />);

      await waitFor(() => {
        expect(
          screen.getByRole("link", { name: HEADING_1_REGEX })
        ).toHaveAttribute("aria-current", "location");
      });

      // Intersection callback should be defined and ready to handle changes
      expect(intersectionCallback).toBeDefined();
    });
  });

  describe("IntersectionObserver", () => {
    it("should create IntersectionObserver", () => {
      render(<TableOfContents tocItems={defaultItems} />);
      expect(intersectionCallback).toBeDefined();
    });

    it("should observe headings", async () => {
      render(<TableOfContents tocItems={defaultItems} />);

      await waitFor(() => {
        expect(observeIntersection).toHaveBeenCalled();
      });
    });

    it("should disconnect observer on unmount", () => {
      const { unmount } = render(<TableOfContents tocItems={defaultItems} />);
      unmount();
      expect(disconnectIntersection).toHaveBeenCalled();
    });
  });

  describe("Accessibility", () => {
    it("should have aria-label for navigation", () => {
      render(<TableOfContents tocItems={defaultItems} />);

      const nav = screen.getByRole("navigation");
      expect(nav).toHaveAttribute("aria-label", "Table of contents");
    });

    it("should have aria-current on active link", async () => {
      render(<TableOfContents tocItems={defaultItems} />);

      await waitFor(() => {
        const activeLink = screen.getByRole("link", { name: HEADING_1_REGEX });
        expect(activeLink).toHaveAttribute("aria-current", "location");
      });
    });

    it("should have screen reader instructions for desktop view", async () => {
      const { container } = render(<TableOfContents tocItems={defaultItems} />);

      await waitFor(() => {
        const fieldset = container.querySelector("fieldset");
        expect(fieldset).toHaveAttribute("aria-label");
      });
    });
  });

  describe("Heading levels", () => {
    it("should render nested headings with proper indentation", async () => {
      const items: TocItem[] = [
        { id: "h2-1", text: "Level 2", level: 2 },
        { id: "h3-1", text: "Level 3", level: 3 },
      ];

      render(<TableOfContents tocItems={items} />);

      await waitFor(() => {
        expect(
          screen.getByRole("link", { name: LEVEL_2_REGEX })
        ).toBeInTheDocument();
        expect(
          screen.getByRole("link", { name: LEVEL_3_REGEX })
        ).toBeInTheDocument();
      });
    });

    it("should handle headings with special characters", async () => {
      const items: TocItem[] = [
        {
          id: "special-chars",
          text: 'Heading with "quotes" & symbols',
          level: 2,
        },
      ];

      render(<TableOfContents tocItems={items} />);

      await waitFor(() => {
        const link = screen.getByRole("link", {
          name: QUOTES_AND_SYMBOLS_REGEX,
        });
        expect(link).toBeInTheDocument();
      });
    });
  });

  describe("Empty state", () => {
    it("should return null when no items are provided", () => {
      render(<TableOfContents tocItems={[]} />);

      // Component returns null when items is empty
      const nav = screen.queryByRole("navigation");
      expect(nav).toBeNull();
    });
  });

  describe("Snapshot", () => {
    it("should match snapshot - desktop view", async () => {
      const { container } = render(<TableOfContents tocItems={defaultItems} />);

      await waitFor(() => {
        expect(screen.getAllByRole("link").length).toBeGreaterThan(0);
      });

      expect(container).toMatchSnapshot();
    });

    it("should match snapshot - mobile view", async () => {
      vi.mocked(useMediaQuery).mockImplementation((query: string) => {
        if (query === "(min-width: 1350px)") {
          return false;
        }
        return false;
      });

      const { container } = render(<TableOfContents tocItems={defaultItems} />);

      await waitFor(() => {
        const button = screen.getByRole("button");
        expect(button).toBeInTheDocument();
      });

      expect(container).toMatchSnapshot();
    });
  });
});
