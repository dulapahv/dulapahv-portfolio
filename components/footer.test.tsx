import { render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { describe, expect, it, vi } from "vitest";

import { Footer } from "./footer";
import { ViewAsAgent } from "./view-as-agent";

vi.mock("next/navigation", () => ({ usePathname: vi.fn() }));

const VIEW_AS_AGENT_REGEX = /view as agent/iu;

describe("Footer", () => {
  it.each([
    ["/", "/.md"],
    ["/contact", "/contact/.md"],
    ["/project/codex", "/project/codex/.md"],
  ])("should link %s to its Markdown version", (pathname, href) => {
    vi.mocked(usePathname).mockReturnValue(pathname);
    render(
      <Footer>
        <ViewAsAgent />
      </Footer>
    );

    expect(screen.getByText(VIEW_AS_AGENT_REGEX)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: `dulapahv.dev${href}` })
    ).toHaveAttribute("href", href);
  });

  it("should not link to Markdown by default", () => {
    vi.mocked(usePathname).mockReturnValue("/missing-page");
    render(<Footer />);

    expect(screen.queryByText(VIEW_AS_AGENT_REGEX)).not.toBeInTheDocument();
  });
});
