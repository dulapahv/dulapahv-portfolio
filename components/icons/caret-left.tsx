import type { IconProps } from "./icon";
import { IconBase } from "./icon";

export function CaretLeftIcon(props: IconProps<"bold">) {
  return (
    <IconBase {...props}>
      <path d="M168.49,199.51a12,12,0,0,1-17,17l-80-80a12,12,0,0,1,0-17l80-80a12,12,0,0,1,17,17L97,128Z" />
    </IconBase>
  );
}
