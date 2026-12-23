import type { ReactNode } from "react";
import Link from "next/link";
import DemoFrame from "@/components/DemoFrame";
import { workHref, workProjects, type WorkProject } from "@/lib/work-projects";

const total = workProjects.length;
const pad = (value: number) => String(value).padStart(2, "0");

export default function CaseStudy({
  project,
  children,
}: {
  project: WorkProject;
  /** The interactive demo for this project. */
  children: ReactNode;
}) {
  const index = workProjects.indexOf(project);
  const previous = workProjects[(index - 1 + total) % total];
  const next = workProjects[(index + 1) % total];
  return (
    <article className="work-selected" aria-labelledby="case-study-title">
      <header className="work-selected-header">
        <p className="work-selected-context">
          <span>
            {pad(index + 1)} / {pad(total)}
          </span>
          {project.context}
        </p>
        <h1 id="case-study-title" tabIndex={-1}>
          {project.title}
        </h1>
        <p>{project.summary}</p>
      </header>

      <div className="work-brief">
        <section aria-labelledby="work-problem-title">
          <h2 id="work-problem-title">The problem</h2>
          <p>{project.problem}</p>
        </section>
        <section aria-labelledby="work-constraints-title">
          <h2 id="work-constraints-title">What I had to work with</h2>
          <ul>
            {project.constraints.map((constraint) => (
              <li key={constraint}>{constraint}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="work-flow" aria-labelledby="work-flow-title">
        <h2 id="work-flow-title">How the real system works</h2>
        <ol>
          {project.flow.map((step) => (
            <li key={step.label}>
              <strong>{step.label}</strong>
              <span>{step.detail}</span>
            </li>
          ))}
        </ol>
      </section>

      <DemoFrame name={project.shortTitle} scenario={project.scenario}>
        {children}
      </DemoFrame>

      <section className="work-options" aria-labelledby="work-options-title">
        <h2 id="work-options-title">Options I weighed</h2>
        <ul>
          {project.options.map((option) => (
            <li
              key={option.choice}
              data-chosen={option.chosen ? "true" : undefined}
            >
              <span className="work-option-verdict">
                {option.chosen ? "Chose" : "Ruled out"}
              </span>
              <div>
                <strong>{option.choice}</strong>
                <p>{option.why}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="work-results">
        <section aria-labelledby="work-built-title">
          <h2 id="work-built-title">What I built</h2>
          <ul>
            {project.built.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <div className="work-results-side">
          <section
            className="work-case-outcome"
            aria-labelledby="work-outcome-title"
          >
            <h2 id="work-outcome-title">What shipped</h2>
            <p>{project.outcome}</p>
          </section>
          {project.checked && (
            <section aria-labelledby="work-checked-title">
              <h2 id="work-checked-title">How I checked it</h2>
              <p>{project.checked}</p>
            </section>
          )}
        </div>
      </div>
      <ul className="work-stack" aria-label="Technologies and skills">
        {project.skills.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>
      <nav className="work-pager" aria-label="Previous and next case study">
        <Link href={workHref(previous)}>
          <small>Previous</small>
          <span>{previous.shortTitle}</span>
        </Link>
        <Link href={workHref(next)}>
          <small>Next</small>
          <span>{next.shortTitle}</span>
        </Link>
      </nav>
    </article>
  );
}
