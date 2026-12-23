import type { Metadata } from "next";
import Link from "next/link";
import LegacyCaseLinks from "@/components/LegacyCaseLinks";
import ArrowIcon from "@/components/ArrowIcon";
import { furtherProjects, workHref, workProjects } from "@/lib/work-projects";
import { SOCIAL_LINKS } from "@/lib/constants";
import "@/styles/work-projects.css";

const description =
  "Nine internal tools Thomas Scheiber built at Refurbed, each as a case study: the problem, the options he weighed, and an interactive rebuild that shows what the real system does underneath.";
export const metadata: Metadata = {
  title: "Work projects",
  description,
  alternates: { canonical: "/workprojects" },
  openGraph: {
    title: "Work projects | Thomas Scheiber",
    description,
    url: "/workprojects",
  },
  twitter: {
    card: "summary_large_image",
    title: "Work projects | Thomas Scheiber",
    description,
  },
};
const legacyRoutes = Object.fromEntries(
  workProjects.map((project) => [project.id, workHref(project)]),
);

export default function WorkProjectsPage() {
  return (
    <main id="main-content" className="work-page">
      <LegacyCaseLinks routes={legacyRoutes} />
      <header className="work-intro">
        <h1>Workflows you can try.</h1>
        <div>
          <p>
            From July 2024 to December 2026 I built internal tools at Refurbed
            in a two-person IT team, usually from the first idea through to
            deployment. Pick one, read what went wrong before it existed, then
            break a rebuilt version with fictional data. Each case study ends
            with what I ruled out and why.
          </p>
          <a href="#more-work">
            Browse smaller projects <ArrowIcon />
          </a>
        </div>
      </header>
      <section aria-labelledby="case-studies-title">
        <h2 id="case-studies-title" className="sr-only">
          Case studies
        </h2>
        <ol className="work-cases">
          {workProjects.map((project, index) => (
            <li key={project.id}>
              <Link href={workHref(project)}>
                <small aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </small>
                <h3>{project.shortTitle}</h3>
                <p>{project.summary}</p>
                <span className="work-cases-skills">
                  {project.skills.slice(0, 3).join(", ")}
                </span>
                <ArrowIcon />
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <section
        id="more-work"
        className="work-further"
        aria-labelledby="more-work-title"
      >
        <header>
          <h2 id="more-work-title">More behind the scenes.</h2>
          <p>
            Other applications and integrations I worked on at Refurbed between
            2024 and 2026. Open a project to see my contribution.
          </p>
        </header>
        <div className="work-project-index">
          {furtherProjects.map((project) => (
            <details id={project.id} key={project.id}>
              <summary>
                <span className="work-index-category">{project.category}</span>
                <span className="work-index-title">{project.title}</span>
                <span className="work-index-toggle" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M5 12h14" />
                    <path className="work-index-plus" d="M12 5v14" />
                  </svg>
                </span>
              </summary>
              <div className="work-index-detail">
                <p>{project.description}</p>
                <div>
                  <h3>
                    My contribution
                    <span className="sr-only">: {project.title}</span>
                  </h3>
                  <p>{project.contribution}</p>
                </div>
                <p className="work-index-skills">{project.skills}</p>
              </div>
            </details>
          ))}
        </div>
      </section>
      <footer className="work-page-footer">
        <p>
          These are simplified reconstructions with fictional data. The demos
          explain the workflows without exposing employer systems, code or
          information.
        </p>
        <div className="work-page-next">
          <a href={`mailto:${SOCIAL_LINKS.email}`}>
            Ask me about this work <ArrowIcon external />
          </a>
          <Link href="/codingprojects">
            Personal projects <ArrowIcon />
          </Link>
        </div>
      </footer>
    </main>
  );
}
