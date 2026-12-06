import type { IconProps } from "./icon";
import { IconBase } from "./icon";

export function DotsThreeIcon(props: IconProps<"regular">) {
  return (
    <IconBase {...props}>
      <path d="M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm56-12a12,12,0,1,0,12,12A12,12,0,0,0,196,116ZM60,116a12,12,0,1,0,12,12A12,12,0,0,0,60,116Z" />
    </IconBase>
  );
}
