"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  DemoAnnouncer,
  DemoTrace,
  type TraceEntry,
  type TraceTone,
} from "./work-demos/Shared";
import { useFocusRescue } from "@/lib/use-focus-rescue";

const pad = (value: number) => String(value).padStart(2, "0");

// Toolbar, trace and live region around one demo. The demo itself is passed in
// by the page, so each case study only loads the demo it shows.
export default function DemoFrame({
  name,
  scenario,
  children,
}: {
  name: string;
  scenario: string;
  children: ReactNode;
}) {
  const [resetCount, setResetCount] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const [trace, setTrace] = useState<TraceEntry[]>([]);
  const frameRef = useRef<HTMLElement>(null);
  const traceRef = useRef<HTMLOListElement>(null);
  const traceId = useRef(0);
  const announce = useCallback(
    (message: string) => setAnnouncement(message),
    [],
  );
  const log = useCallback(
    (source: string, text: string, tone: TraceTone = "info") =>
      setTrace((entries) => [
        ...entries.slice(-39),
        { id: ++traceId.current, source, text, tone },
      ]),
    [],
  );
  useFocusRescue(frameRef);
  useEffect(() => {
    const node = traceRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [trace]);

  return (
    <section
      className="work-demo-frame"
      ref={frameRef}
      aria-labelledby="work-demo-title"
    >
      <div className="work-demo-toolbar">
        <h2 id="work-demo-title">
          <span className="work-demo-dot" aria-hidden="true" />
          Try it yourself
        </h2>
        <button
          type="button"
          onClick={() => {
            setResetCount((count) => count + 1);
            setTrace([]);
            setAnnouncement("");
          }}
        >
          Reset demo
        </button>
      </div>
      <p className="work-demo-prompt">{scenario}</p>
      <DemoAnnouncer.Provider value={announce}>
        <DemoTrace.Provider value={log}>
          <Fragment key={resetCount}>{children}</Fragment>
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
            Each action shows up here as the steps the real system runs: what it
            checks, what it records and what it refuses to do.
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
      <p
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {name}. {resetCount > 0 && trace.length === 0 && "Demo reset. "}
        {announcement || scenario}
      </p>
      <div className="work-demo-footnote">
        Fictional data. Runs in your browser. No work systems are contacted.
      </div>
    </section>
  );
}
