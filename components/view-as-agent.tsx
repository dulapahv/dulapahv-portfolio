"use client";

import { usePathname } from "next/navigation";

import { getMarkdownPath } from "@/lib/markdown-path";

export function ViewAsAgent() {
  const path = getMarkdownPath(usePathname());

  return (
    <p>
      View as Agent:{" "}
      <a
        className="break-all text-mirai-red underline underline-offset-2 hover:decoration-2"
        href={path}
      >
        dulapahv.dev{path}
      </a>
      .
    </p>
  );
}
