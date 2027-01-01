import type { ReactNode } from "react";

export function SkeletonCards({ count = 3, className = "" }: { count?: number; className?: string }) {
  return <div className={`ra-skeleton-grid ${className}`} role="status" aria-label="Loading content" aria-busy="true">
    {Array.from({ length: count }, (_, index) => <article className="ra-skeleton-card" key={index}>
      <span className="ra-skeleton-line is-short" /><span className="ra-skeleton-line is-title" />
      <span className="ra-skeleton-line" /><span className="ra-skeleton-line is-medium" />
      <span className="ra-skeleton-block" />
    </article>)}
    <span className="sr-only">Loading content. Please wait.</span>
  </div>;
}

export function EmptyState({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return <section className="ra-empty-state" role="status">
    <span className="ra-empty-state-mark" aria-hidden="true">—</span>
    <h3>{title}</h3><div>{children}</div>{action && <div className="ra-empty-state-action">{action}</div>}
  </section>;
}
