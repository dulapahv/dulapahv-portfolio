// Paths from Phosphor Icons (https://phosphoricons.com), MIT License,
// Copyright (c) 2020 Phosphor Icons. Each icon file keeps only the weights the
// site uses, so the other weights stay out of the bundle.
import type { ComponentType, SVGProps } from "react";

type IconWeight = "bold" | "fill" | "regular";

export type IconProps<W extends IconWeight = "regular"> =
  SVGProps<SVGSVGElement> & { weight?: W };

export type Icon = ComponentType<IconProps>;

export function IconBase({ weight: _weight, ...props }: IconProps<IconWeight>) {
  return (
    <svg
      fill="currentColor"
      height="1em"
      viewBox="0 0 256 256"
      width="1em"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    />
  );
}
