import type { IconProps } from "./icon";
import { IconBase } from "./icon";

const paths = {
  bold: (
    <path d="M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z" />
  ),
  regular: (
    <path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z" />
  ),
};

export function CaretRightIcon({
  weight = "regular",
  ...props
}: IconProps<"bold" | "regular">) {
  return <IconBase {...props}>{paths[weight]}</IconBase>;
}
