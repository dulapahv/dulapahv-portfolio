import type { ReactNode } from "react";
import { Suspense } from "react";

import { Link } from "@/components/link";
import { GITHUB_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

import { CurrentYear } from "./current-year/current-year";

export function Footer({ children }: { children?: ReactNode }) {
  return (
    <footer className={cn("mt-16 w-fit font-archivo")} data-destructible>
      <div className="flex flex-col gap-y-1 text-sm text-foreground-muted">
        <p>
          ©{" "}
          <Suspense fallback="2024">
            <CurrentYear />
          </Suspense>{" "}
          Dulapah Vibulsanti. All rights reserved.
        </p>
        <p>
          View the{" "}
          <Link
            className={cn(
              "text-mirai-red underline underline-offset-2",
              "hover:decoration-2"
            )}
            href={`${GITHUB_URL}/dulapahv-portfolio`}
          >
            source code
          </Link>
          .
        </p>
        <p>
          AI Chat:{" "}
          {/* Plain anchor: /chat is a static file, not a Next.js route. */}
          <a
            className={cn(
              "text-mirai-red underline underline-offset-2",
              "hover:decoration-2"
            )}
            href="/chat"
          >
            dulapahv.dev/chat
          </a>
          .
        </p>
        {children}
      </div>
    </footer>
  );
}
