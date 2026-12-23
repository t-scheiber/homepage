"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Lives in the shared layout, so it keeps its scroll position and focus while
// the visitor steps through the case studies.
export default function CaseStudyNav({
  items,
}: {
  items: { href: string; title: string }[];
}) {
  const pathname = usePathname();
  const listRef = useRef<HTMLOListElement>(null);
  const previousPath = useRef(pathname);
  // Previous and Next sit at the end of the page they replace, so keyboard focus
  // would drop to <body>. Continue at the new title instead.
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    if (document.activeElement && document.activeElement !== document.body)
      return;
    document.getElementById("case-study-title")?.focus({ preventScroll: true });
  }, [pathname]);
  // On phones the list is a horizontal row; keep the current chip in view.
  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>("[aria-current]");
    if (!list || !current || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({
      left: current.offsetLeft - (list.clientWidth - current.offsetWidth) / 2,
      behavior: "auto",
    });
  }, [pathname]);
  return (
    <nav className="work-selector" aria-label="Case studies">
      <Link href="/workprojects" className="work-selector-back">
        <span aria-hidden="true">←</span> All work
      </Link>
      <ol ref={listRef} className="work-selector-list">
        {items.map(({ href, title }, index) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
            >
              <small aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </small>
              <span>{title}</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
