"use client";

import { useState } from "react";
import { DemoHeading, DemoStatus, useTrace } from "./Shared";

type StepState = "done" | "failed" | "held";
interface Step {
  title: string;
  detail: string;
  state: StepState;
}

export default function LifecycleDemo() {
  const trace = useTrace();
  const [scenario, setScenario] = useState("starting");
  const [failure, setFailure] = useState(true);
  const [equipment, setEquipment] = useState(true);
  const [ran, setRan] = useState(false);
  const [retried, setRetried] = useState(false);
  const future = scenario === "future";
  const leaving = scenario === "leaving";

  function steps(): Step[] {
    if (future)
      return [
        {
          title: "Check the start date",
          detail: "The first day has moved",
          state: "done",
        },
        {
          title: "Review the welcome session",
          detail: "Wait for the new date before booking",
          state: "held",
        },
        {
          title: "Preserve equipment preparation",
          detail: "Keep the reserved kit",
          state: "done",
        },
      ];
    const skipped = retried ? " · Skipped on retry, already done" : "";
    return [
      {
        title: "Check the start date",
        detail: leaving ? "Departure confirmed" : "First day confirmed",
        state: "done",
      },
      {
        title: "Update desk assignment",
        detail: (leaving ? "Desk released" : "Desk reserved") + skipped,
        state: "done",
      },
      equipment
        ? {
            title: "Coordinate equipment",
            detail:
              (leaving
                ? "Equipment collection added to the checklist"
                : "Starter kit prepared") + skipped,
            state: "done",
          }
        : {
            title: "Coordinate equipment",
            detail: leaving
              ? "No assigned equipment · No collection needed"
              : "No assigned equipment · Nothing to prepare",
            state: "held",
          },
      {
        title: "Book a handover session",
        detail: failure
          ? "Service unavailable · Needs follow-up"
          : "Session booked",
        state: failure ? "failed" : "done",
      },
    ];
  }

  function run() {
    setRan(true);
    setRetried(false);
    trace("checklist", "Started the sample checklist for Alex Morgan.");
    for (const step of steps()) {
      trace(
        "tasks",
        `${step.title} · ${step.detail}`,
        step.state === "failed"
          ? "error"
          : step.state === "held"
            ? "warn"
            : "ok",
      );
    }
  }

  function retry() {
    setFailure(false);
    setRan(true);
    setRetried(true);
    trace("checklist", "Skipped the completed tasks.");
    trace("calendar", "Handover session booked.", "ok");
  }

  function resetRun() {
    setRan(false);
    setRetried(false);
  }

  return (
    <div className="demo-split">
      <div className="demo-main">
        <DemoHeading
          title="Inspect a lifecycle run"
          detail="Alex Morgan · Fictional employee record"
        />
        <div className="demo-field">
          <label htmlFor="lifecycle-event">Example event</label>
          <select
            id="lifecycle-event"
            value={scenario}
            onChange={(event) => {
              setScenario(event.target.value);
              resetRun();
            }}
          >
            <option value="starting">First day at the studio</option>
            <option value="leaving">Confirmed departure</option>
            <option value="future">Postponed start</option>
          </select>
        </div>
        <label className="demo-check">
          <input
            type="checkbox"
            checked={failure}
            disabled={future}
            onChange={(event) => {
              setFailure(event.target.checked);
              resetRun();
            }}
          />
          Simulate a calendar outage
        </label>
        <label className="demo-check">
          <input
            type="checkbox"
            checked={equipment}
            disabled={future}
            onChange={(event) => {
              setEquipment(event.target.checked);
              resetRun();
            }}
          />
          Employee has assigned equipment
        </label>
        <button className="demo-button" onClick={run}>
          Run sample workflow
        </button>
        {ran && (
          <ol className="demo-run-list" aria-label="Workflow result">
            {steps().map(({ title, detail, state }) => (
              <li key={title} data-state={state}>
                <span className="demo-run-indicator" aria-hidden="true" />
                <div>
                  <strong>{title}</strong>
                  <span>{detail}</span>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
      <div className="demo-aside">
        <h4>Completion is explicit</h4>
        {!ran ? (
          <DemoStatus>
            Run the example to inspect the result of each independent step.
          </DemoStatus>
        ) : future ? (
          <DemoStatus tone="success">
            Preparation preserved. The booking can wait for the new date.
          </DemoStatus>
        ) : failure ? (
          <>
            <DemoStatus tone="warning">
              Partially completed. The calendar is offline. Retry the booking
              when it comes back.
            </DemoStatus>
            <button className="demo-secondary" onClick={retry}>
              Retry with service available
            </button>
          </>
        ) : (
          <DemoStatus tone="success">
            {retried
              ? "All sample steps confirmed. Retrying did not repeat the completed equipment work."
              : "All sample steps confirmed on the first run."}
          </DemoStatus>
        )}
        <dl className="demo-facts">
          <div>
            <dt>Retry rule</dt>
            <dd>Only repeat the unfinished task</dd>
          </div>
        </dl>
        <p className="demo-caption">
          The studio, calendar and staff record are fictional.
        </p>
      </div>
    </div>
  );
}
