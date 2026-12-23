import type { ReactNode } from "react";
import CaseStudyNav from "@/components/CaseStudyNav";
import { workHref, workProjects } from "@/lib/work-projects";
import "@/styles/work-projects.css";

const items = workProjects.map((project) => ({
  href: workHref(project),
  title: project.shortTitle,
}));

export default function CaseStudyLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main-content" className="work-page work-showcase">
      <CaseStudyNav items={items} />
      <div className="work-case">{children}</div>
    </main>
  );
}
