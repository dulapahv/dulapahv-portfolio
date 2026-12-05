"use client";

import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import type { MouseEvent } from "react";
import { useRef, useState } from "react";
import { Link } from "@/components/link";
import { cn } from "@/lib/utils";
import { Card } from "../card";
import { CardHeader } from "../card-header";

const getLineWidth = (index: number): string => {
  const widths = ["w-3/4", "w-4/5", "w-2/3", "w-3/4", "w-1/2", "w-3/5"];
  return widths[index] || "w-3/5";
};

export const ResumeCard = () => {
  const documentRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!documentRef.current) {
      return;
    }

    const card = documentRef.current;
    const rect = card.getBoundingClientRect();

    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    const nextRotateY = (x / rect.width) * 20;
    const nextRotateX = -(y / rect.height) * 20;

    setRotateY(nextRotateY);
    setRotateX(nextRotateX);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <Link
      className="group block h-full"
      href="https://dulapahv.dev/resume"
      title="View my résumé"
    >
      <Card
        className="flex h-full flex-col overflow-hidden p-5"
        containerClassName="h-full"
      >
        <CardHeader
          action={
            <ArrowUpRightIcon
              className="size-5 text-foreground-muted transition-colors group-hover:text-mirai-red"
              weight="regular"
            />
          }
          title="Résumé"
        />

        {/* biome-ignore lint/a11y/noStaticElementInteractions: decorative 3D tilt effect on mouse move */}
        <div
          className="relative flex flex-1 cursor-crosshair items-center justify-center overflow-hidden rounded-md border border-border-subtle perspective-[1000px]"
          onMouseLeave={handleMouseLeave}
          onMouseMove={handleMouseMove}
          role="presentation"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--color-border-subtle)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border-subtle)_1px,transparent_1px)] bg-size-[24px_24px] bg-center"
          />

          <div
            aria-hidden="true"
            className={cn(
              "relative h-32 w-24 rounded-sm border border-border bg-background-elevated shadow-xl transition-transform duration-300 ease-out transform-3d",
              "group-hover:scale-105"
            )}
            ref={documentRef}
            style={{
              transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
            }}
          >
            <div className="absolute inset-0 flex flex-col justify-evenly p-3 backface-hidden">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div className="flex gap-1" key={`resume-line-${i}`}>
                  <div
                    className={cn(
                      "h-0.5 rounded-full bg-foreground/20",
                      getLineWidth(i)
                    )}
                  />
                </div>
              ))}
            </div>
            <div className="absolute inset-0 flex rotate-y-180 items-center justify-center text-sm text-foreground/60 select-none backface-hidden">
              ฅ^•ﻌ•^ฅ
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
};
