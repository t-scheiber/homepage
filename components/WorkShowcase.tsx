"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  DemoAnnouncer,
  DemoTrace,
  type TraceEntry,
  type TraceTone,
} from "./work-demos/Shared";
import { useFocusRescue } from "@/lib/use-focus-rescue";
import { workProjects, type DemoId } from "@/lib/work-projects";
import EquipmentDemo from "./work-demos/EquipmentDemo";
import PlatformDemo from "./work-demos/PlatformDemo";
import SupportDemo from "./work-demos/SupportDemo";
import DevicesDemo from "./work-demos/DevicesDemo";
import LifecycleDemo from "./work-demos/LifecycleDemo";
import AccessDemo from "./work-demos/AccessDemo";
import ConnectionsDemo from "./work-demos/ConnectionsDemo";
import SchedulerDemo from "./work-demos/SchedulerDemo";
import TrainingDemo from "./work-demos/TrainingDemo";

const demos = {
  equipment: EquipmentDemo,
  platform: PlatformDemo,
  support: SupportDemo,
  devices: DevicesDemo,
  lifecycle: LifecycleDemo,
  access: AccessDemo,
  connections: ConnectionsDemo,
  scheduler: SchedulerDemo,
  training: TrainingDemo,
};
const total = workProjects.length;
const pad = (value: number) => String(value).padStart(2, "0");
const getServerSelection = (): DemoId => "equipment";
function getSelection(): DemoId | null {
  return (
    workProjects.find((project) => `#${project.id}` === window.location.hash)
      ?.id ?? null
  );
}
function subscribe(notify: () => void) {
  window.addEventListener("hashchange", notify);
  window.addEventListener("popstate", notify);
  return () => {
    window.removeEventListener("hashchange", notify);
    window.removeEventListener("popstate", notify);
  };
}

export default function WorkShowcase() {
  const hashSelection = useSyncExternalStore(
    subscribe,
    getSelection,
    getServerSelection,
  );
  const [selection, setSelection] = useState<DemoId>("equipment");
  const [resetCount, setResetCount] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const [trace, setTrace] = useState<TraceEntry[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const traceRef = useRef<HTMLOListElement>(null);
  const traceId = useRef(0);
  const announce = useCallback((message: string) => setAnnouncement(message), []);
  const log = useCallback(
    (source: string, text: string, tone: TraceTone = "info") =>
      setTrace((entries) => [
        ...entries.slice(-39),
        { id: ++traceId.current, source, text, tone },
      ]),
    [],
  );
  useFocusRescue(frameRef);
  // A shared link such as /workprojects#platform lands on the demo itself.
  useEffect(() => {
    if (!getSelection()) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    sectionRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, []);
  // On phones the picker is a horizontal row; keep the current chip in view.
  useEffect(() => {
    const list = listRef.current;
    const pressed = list?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!list || !pressed || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({
      left: pressed.offsetLeft - (list.clientWidth - pressed.offsetWidth) / 2,
      behavior: "auto",
    });
  }, [selection]);
  useEffect(() => {
    const node = traceRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [trace]);
  // Section anchors must not discard the currently open demo or its draft.
  if (hashSelection && hashSelection !== selection) {
    setSelection(hashSelection);
    // Clear before committing the next demo, including Back/Forward changes.
    setAnnouncement("");
    setTrace([]);
  }
  const index = workProjects.findIndex((candidate) => candidate.id === selection);
  const project = workProjects[index];
  const previous = workProjects[(index - 1 + total) % total];
  const next = workProjects[(index + 1) % total];
  const Demo = demos[selection];
  function select(id: DemoId, scroll = false) {
    if (id !== selection) setAnnouncement("");
    // One history entry per demo, so Back steps through the demos visited.
    if (window.location.hash !== `#${id}`) window.history.pushState(null, "", `#${id}`);
    window.dispatchEvent(new window.Event("hashchange"));
    window.setTimeout(() => {
      headingRef.current?.focus({ preventScroll: true });
      if (scroll) {
        const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        sectionRef.current?.scrollIntoView?.({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
    }, 0);
  }
  return (
    <section
      className="work-showcase"
      aria-label="Interactive case studies"
    >
      <div className="work-selector">
        <p className="work-selector-label" id="work-selector-label">
          {total} case studies
        </p>
        <div
          ref={listRef}
          className="work-selector-list"
          role="group"
          aria-labelledby="work-selector-label"
        >
          {workProjects.map((item, position) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={selection === item.id}
              onClick={() => select(item.id)}
            >
              <small aria-hidden="true">{pad(position + 1)}</small>
              <span>{item.shortTitle}</span>
            </button>
          ))}
        </div>
        <p className="work-selector-note">
          Each one starts with the problem, lets you break a rebuilt version
          and ends with what I chose and why.
        </p>
      </div>
      <div ref={sectionRef} className="work-selected">
        <header className="work-selected-header">
          <p className="work-selected-context">
            <span>
              {pad(index + 1)} / {pad(total)}
            </span>
            {project.context}
          </p>
          <h2 id="selected-project-title" ref={headingRef} tabIndex={-1}>
            {project.title}
          </h2>
          <p>{project.summary}</p>
        </header>

        <div className="work-brief">
          <div>
            <h3>The problem</h3>
            <p>{project.problem}</p>
          </div>
          <div>
            <h3>What I had to work with</h3>
            <ul>
              {project.constraints.map((constraint) => (
                <li key={constraint}>{constraint}</li>
              ))}
            </ul>
          </div>
        </div>

        <figure className="work-flow">
          <figcaption>How the real system works</figcaption>
          <ol>
            {project.flow.map((step) => (
              <li key={step.label}>
                <strong>{step.label}</strong>
                <span>{step.detail}</span>
              </li>
            ))}
          </ol>
        </figure>

        <div className="work-demo-frame" ref={frameRef}>
          <div className="work-demo-toolbar">
            <span>
              <span className="work-demo-dot" aria-hidden="true" />
              Try it yourself
            </span>
            <button
              type="button"
              onClick={() => {
                setResetCount((count) => count + 1);
                setTrace([]);
                setAnnouncement("Demo reset.");
              }}
            >
              Reset demo
            </button>
          </div>
          <p className="work-demo-prompt">{project.scenario}</p>
          <DemoAnnouncer.Provider value={announce}>
            <DemoTrace.Provider value={log}>
              <Demo key={`${selection}-${resetCount}`} />
            </DemoTrace.Provider>
          </DemoAnnouncer.Provider>
          <section className="work-trace" aria-labelledby="work-trace-title">
            <div className="work-trace-head">
              <h3 id="work-trace-title">Under the hood</h3>
              <span>
                {trace.length
                  ? `${trace.length} ${trace.length === 1 ? "event" : "events"}`
                  : "Waiting for your first action"}
              </span>
            </div>
            {trace.length === 0 ? (
              <p className="work-trace-empty">
                Each action shows up here as the steps the real system runs:
                what it checks, what it records and what it refuses to do.
              </p>
            ) : (
              <ol ref={traceRef} tabIndex={0} aria-label="System events">
                {trace.map((entry, position) => (
                  <li key={entry.id} data-tone={entry.tone}>
                    <span className="work-trace-step" aria-hidden="true">
                      {pad(position + 1)}
                    </span>
                    <span className="work-trace-source">{entry.source}</span>
                    <span className="work-trace-text">{entry.text}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
          <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            {project.shortTitle}. {announcement || project.scenario}
          </p>
          <div className="work-demo-footnote">
            Fictional data. Runs in your browser. No work systems are contacted.
          </div>
        </div>

        <section className="work-options" aria-labelledby="work-options-title">
          <h3 id="work-options-title">Options I weighed</h3>
          <ul>
            {project.options.map((option) => (
              <li key={option.choice} data-chosen={option.chosen ? "true" : undefined}>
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
            <h3 id="work-built-title">What I built</h3>
            <ul>
              {project.built.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          <div className="work-results-side">
            <section className="work-case-outcome" aria-labelledby="work-outcome-title">
              <h3 id="work-outcome-title">What shipped</h3>
              <p>{project.outcome}</p>
            </section>
            {project.checked && (
              <section aria-labelledby="work-checked-title">
                <h3 id="work-checked-title">How I checked it</h3>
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
        <nav className="work-pager" aria-label="Case studies">
          <button type="button" onClick={() => select(previous.id, true)}>
            <small>Previous</small>
            <span>{previous.shortTitle}</span>
          </button>
          <button type="button" onClick={() => select(next.id, true)}>
            <small>Next</small>
            <span>{next.shortTitle}</span>
          </button>
        </nav>
      </div>
    </section>
  );
}
