import { SkeletonCards } from "./components/ui-states";

export default function Loading() {
  return <main className="page-wrap ra-route-loading" aria-label="Loading page">
    <div className="ra-skeleton-hero"><span className="ra-skeleton-line is-short"/><span className="ra-skeleton-line is-heading"/><span className="ra-skeleton-line is-medium"/></div>
    <SkeletonCards count={6}/>
  </main>;
}
