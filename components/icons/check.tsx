import type { IconProps } from "./icon";
import { IconBase } from "./icon";

export function CheckIcon(props: IconProps<"regular">) {
  return (
    <IconBase {...props}>
      <path d="M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z" />
    </IconBase>
  );
}
