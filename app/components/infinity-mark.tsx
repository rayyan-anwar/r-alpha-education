import type { HTMLAttributes } from "react";

type InfinityMarkProps = HTMLAttributes<HTMLSpanElement>;

export function InfinityMark({ className = "", ...props }: InfinityMarkProps) {
  return (
    <span className={`infinity-mark ${className}`.trim()} role="img" aria-label="R-Alpha Education logo" {...props}>
      <svg className="infinity-mark-art" viewBox="0 0 64 40" aria-hidden="true" focusable="false">
        <path d="M8 20C8 8 20 5 32 20S56 32 56 20 44 8 32 20 8 32 8 20Z" />
      </svg>
    </span>
  );
}
