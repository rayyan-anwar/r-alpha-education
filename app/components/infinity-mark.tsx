import type { HTMLAttributes } from "react";

type InfinityMarkProps = HTMLAttributes<HTMLSpanElement>;

export function InfinityMark({ className = "", ...props }: InfinityMarkProps) {
  return (
    <span
      className={`infinity-mark ${className}`.trim()}
      role="img"
      aria-label="R-Alpha infinity mark"
      {...props}
    >
      ∞
    </span>
  );
}
