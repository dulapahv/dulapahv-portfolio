"use client";

import { useTheme } from "next-themes";
import { useCallback, useEffect, useRef, useState } from "react";
import { MonitorIcon } from "@/components/icons/monitor";
import { MoonIcon } from "@/components/icons/moon";
import { SunIcon } from "@/components/icons/sun";

const themes = [
  { key: "system", icon: MonitorIcon, label: "System theme" },
  { key: "light", icon: SunIcon, label: "Light theme" },
  { key: "dark", icon: MoonIcon, label: "Dark theme" },
];

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const buttonsRef = useRef(new Map<string, HTMLButtonElement>());
  const [indicator, setIndicator] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);

  useEffect(() => setMounted(true), []);

  const updateIndicator = useCallback(() => {
    if (!theme) {
      setIndicator(null);
      return;
    }
    const btn = buttonsRef.current.get(theme);
    if (!btn?.offsetParent) {
      return;
    }
    setIndicator({
      left: btn.offsetLeft,
      top: btn.offsetTop,
      width: btn.offsetWidth,
      height: btn.offsetHeight,
    });
  }, [theme]);

  useEffect(() => {
    if (!mounted) {
      return;
    }
    updateIndicator();
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [mounted, updateIndicator]);

  if (!mounted) {
    return null;
  }

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme);
  };

  return (
    <fieldset
      aria-label="Theme selection"
      className="relative inline-flex h-8 items-center rounded-full bg-background-elevated/90 ring-1 ring-border backdrop-blur-xl"
    >
      {indicator ? (
        <div
          className="pointer-events-none absolute rounded-full border border-border-subtle bg-background-muted shadow-sm transition-[left,width] duration-500 ease-spring-indicator"
          style={{
            top: indicator.top,
            left: indicator.left,
            width: indicator.width,
            height: indicator.height,
          }}
        />
      ) : null}
      {themes.map(({ key, icon: Icon, label }) => {
        const isActive = theme === key;
        return (
          <button
            aria-label={`${label}${isActive ? ", currently selected" : ""}`}
            aria-pressed={isActive}
            className="relative mx-0.5 flex size-7 items-center justify-center rounded-full transition-transform duration-400 ease-spring-press hover:scale-115 active:scale-95"
            key={key}
            onClick={() => handleThemeChange(key)}
            ref={(el) => {
              if (el) {
                buttonsRef.current.set(key, el);
              }
            }}
            type="button"
          >
            <Icon
              aria-hidden="true"
              className="relative m-auto size-4 text-foreground-subtle"
            />
          </button>
        );
      })}

      <div aria-atomic="true" aria-live="polite" className="sr-only">
        Theme changed to {themes.find((t) => t.key === theme)?.label}
      </div>
    </fieldset>
  );
}
