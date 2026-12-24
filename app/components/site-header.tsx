"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { InfinityMark } from "./infinity-mark";
import { ThemeToggle } from "./site-effects";

type NavLink = readonly [label: string, href: string];
type NavGroup = { title: string; links: NavLink[] };

const groups: NavGroup[] = [
  { title: "Workspace", links: [["Overview", "/dashboard"], ["My learning", "/learn"], ["Student digital library", "/library"], ["All courses", "/courses"], ["Assignments", "/assignments"], ["Live classes & doubts", "/classroom"], ["Teach on R-Alpha", "/teach"]] },
  { title: "Course library", links: [["Academic classes", "/courses?category=academic"], ["Other learning", "/courses?category=other"], ["Approved teachers", "/teachers"]] },
  { title: "Discover", links: [["Opportunities", "/opportunities"], ["Scholarships", "/scholarships"], ["Partners & advertise", "/partners"], ["Exam preparation", "/exams"], ["Practice tests", "/practice"], ["Exam calendar", "/calendar"], ["Admit cards & results", "/exam-updates"]] },
  { title: "My progress", links: [["Attendance & lectures", "/attendance"], ["Learning analytics", "/analytics"], ["Notifications", "/notifications"], ["Opportunity Passport", "/passport"], ["Study roadmap", "/roadmap"], ["Saved courses", "/saved-courses"]] },

];

function subscribeToLocation(callback: () => void) {
  const onPopState = () => {
    delete document.documentElement.dataset.routeSearch;
    callback();
  };
  window.addEventListener("popstate", onPopState);
  window.addEventListener("r-alpha-location-change", callback);
  return () => {
    window.removeEventListener("popstate", onPopState);
    window.removeEventListener("r-alpha-location-change", callback);
  };
}
function getLocationSearch() {
  return document.documentElement.dataset.routeSearch ?? window.location.search;
}
function getServerLocationSearch() {
  return "";
}

export function SiteHeader() {
  const pathname = usePathname();
  const query = useSyncExternalStore(subscribeToLocation, getLocationSearch, getServerLocationSearch);

  const activeLink = groups.flatMap((group) => group.links).find(([, href]) => {
    const [path, search] = href.split("?");
    if (pathname !== path && !pathname.startsWith(path + "/")) return false;
    if (search) return query === `?${search}`;
    return !groups.flatMap((group) => group.links).some(([, candidate]) => candidate.startsWith(path + "?") && query === candidate.slice(path.length));
  });
  const activeTitle = activeLink?.[0] ?? (pathname === "/" ? "HOME" : "LEARNING WORKSPACE");

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <aside className="student-sidebar" aria-label="Workspace navigation">
        <Link className="wordmark sidebar-brand" href="/" aria-label="R-Alpha Education home">
          <InfinityMark />
          <span className="wordmark-type">R-ALPHA <small>EDUCATION</small></span>
        </Link>
        <div className="sidebar-caption">YOUR R-ALPHA WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {groups.map((group) => (
            <section className="sidebar-group" key={group.title}>
              <h2>{group.title}</h2>
              {group.links.map(([label, href]) => {
                const [path, search] = href.split("?");
                const isPathMatch = pathname === path || pathname.startsWith(path + "/");
                const isQueryMatch = search ? query === `?${search}` : !groups.flatMap((item) => item.links).some(([, candidate]) => candidate.startsWith(path + "?") && query === candidate.slice(path.length));
                const active = isPathMatch && isQueryMatch;
                return <Link key={href} href={href} scroll={false}
                  onClick={() => {
                    document.documentElement.dataset.routeSearch = search ? `?${search}` : "";
                    window.dispatchEvent(new Event("r-alpha-location-change"));
                  }}
                  aria-current={active ? "page" : undefined} className={active ? "is-active" : undefined}>
                  <span className="sidebar-link-mark" aria-hidden="true" />{label}
                </Link>;
              })}
            </section>
          ))}
        </nav>
        <div className="sidebar-bottom"><span>LEARN. PREPARE. APPLY. GROW.</span><small>R-ALPHA EDUCATION</small></div>
      </aside>
      <header className="site-header workspace-header">
        <span className="header-context" aria-live="polite">{activeTitle}</span>
        <ThemeToggle />
        <Link className="header-action" href="/login">Sign in <span>↗</span></Link>
      </header>
    </>
  );
}
