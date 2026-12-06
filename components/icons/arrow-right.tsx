import type { IconProps } from "./icon";
import { IconBase } from "./icon";

const paths = {
  bold: (
    <path d="M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z" />
  ),
  regular: (
    <path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z" />
  ),
};

export function ArrowRightIcon({
  weight = "regular",
  ...props
}: IconProps<"bold" | "regular">) {
  return <IconBase {...props}>{paths[weight]}</IconBase>;
}
