// biome-ignore-all lint/style/noExcessiveClassesPerFile: stand-ins for the two observer APIs jsdom lacks
import type { PropsWithChildren } from "react";

import "@testing-library/jest-dom/vitest";

import { afterEach, vi } from "vitest";

// Mock Date BEFORE any imports happen (using vi.hoisted)
// This ensures JSON-LD schemas and other module-level code use the mocked date
vi.hoisted(() => {
  const mockDate = new Date("2007-01-09T09:41:00.000Z");
  vi.setSystemTime(mockDate);
});

// cn() only joins classes (tailwind-merge would add 7 KB to every page), so a
// class that repeats or clashes with a later one fails the test instead.
const cnProblems = vi.hoisted(() => [] as string[]);
const WHITESPACE_REGEX = /\s+/u;

vi.mock("@/lib/utils", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/utils")>();
  const { twMerge } = await import("tailwind-merge");
  return {
    ...actual,
    cn: (...inputs: Parameters<typeof actual.cn>) => {
      const classes = actual.cn(...inputs);
      const list = classes.split(WHITESPACE_REGEX).filter(Boolean);
      const kept = new Set(twMerge(classes).split(" "));
      const repeated = list.filter((c, i) => list.indexOf(c) !== i);
      const clashing = list.filter((c) => !kept.has(c));
      if (repeated.length > 0) {
        cnProblems.push(`cn("${classes}") repeats ${repeated.join(" ")}`);
      }
      if (clashing.length > 0) {
        cnProblems.push(
          `cn("${classes}"): ${clashing.join(" ")} clashes with a later class, and CSS order (not class order) picks the winner`
        );
      }
      return classes;
    },
  };
});

afterEach(() => {
  if (cnProblems.length > 0) {
    const message = [...new Set(cnProblems)].join("\n");
    cnProblems.length = 0;
    throw new Error(message);
  }
});

// Mock React's ViewTransition component
vi.mock("react", async () => {
  const actual = await vi.importActual("react");
  return {
    ...actual,
    ViewTransition: ({ children }: PropsWithChildren) => <div>{children}</div>,
  };
});

vi.mock("next/font/google", () => ({
  Archivo: () => ({
    className: "mocked-archivo",
    variable: "mocked-archivo-variable",
  }),
  Geist_Mono: () => ({
    className: "mocked-geist-mono",
    variable: "mocked-geist-mono-variable",
  }),
  IBM_Plex_Sans: () => ({
    className: "mocked-ibm-plex-sans",
    variable: "mocked-ibm-plex-sans-variable",
  }),
}));

vi.mock("react-medium-image-zoom", () => ({
  default: ({ children }: PropsWithChildren) => (
    <span data-testid="zoom-wrapper">{children}</span>
  ),
}));

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
};

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = vi.fn(() => []);
  root = null;
  rootMargin = "";
  scrollMargin = "";
  thresholds = [];
};

// Mock matchMedia
if (typeof window !== "undefined") {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}
