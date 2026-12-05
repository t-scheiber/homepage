"use client";

import { useState } from "react";
import { DemoHeading, DemoStatus, useTrace } from "./Shared";

type StepState = "done" | "failed" | "held";
interface Step {
  title: string;
  detail: string;
  state: StepState;
}

const PRIVATE_ADDRESS = "alex.private@example.com";

export default function LifecycleDemo() {
  const trace = useTrace();
  const [scenario, setScenario] = useState("returning");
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
          title: "Read HR record",
          detail: "Start date is in the future. Not a departure",
          state: "done",
        },
        {
          title: "Evaluate removal event",
          detail: "Held. A group removal alone does not mean someone is leaving",
          state: "held",
        },
        {
          title: "Preserve equipment preparation",
          detail: "No offboarding changes",
          state: "done",
        },
      ];
    const skipped = retried ? " · Skipped on retry, already done" : "";
    return [
      {
        title: "Read HR record",
        detail: leaving ? "Departure confirmed" : "Return from leave confirmed",
        state: "done",
      },
      {
        title: "Update inventory record",
        detail:
          (leaving ? "Record deactivated" : "Record reactivated") + skipped,
        state: "done",
      },
      equipment
        ? {
            title: "Coordinate equipment",
            detail:
              (leaving
                ? `Return invitation queued for ${PRIVATE_ADDRESS}`
                : "Existing preparation preserved") + skipped,
            state: "done",
          }
        : {
            title: "Coordinate equipment",
            detail: leaving
              ? "No assigned equipment · No invitation sent"
              : "No assigned equipment · Nothing to prepare",
            state: "held",
          },
      {
        title: "Directory / mailbox step",
        detail: failure
          ? "Service unavailable · Needs follow-up"
          : "Sample operation confirmed",
        state: failure ? "failed" : "done",
      },
    ];
  }

  function run() {
    setRan(true);
    setRetried(false);
    trace("hr", "Group removal event received for Alex Morgan.");
    if (future) {
      trace(
        "hr",
        "Start date is in the future, so this is not a departure. Offboarding held.",
        "warn",
      );
      trace("inventory", "Equipment preparation left unchanged.", "ok");
      return;
    }
    trace(
      "inventory",
      leaving ? "Inventory record deactivated." : "Inventory record reactivated.",
      "ok",
    );
    if (!equipment)
      trace(
        "inventory",
        "No equipment assigned. No return invitation is created.",
      );
    else if (leaving)
      trace(
        "mailer",
        `Return invitation queued for the private address ${PRIVATE_ADDRESS}. The work mailbox is about to close.`,
        "ok",
      );
    else trace("inventory", "Existing equipment preparation kept.", "ok");
    if (failure)
      trace(
        "directory",
        "Directory service unavailable. Step marked failed, run reported as partial.",
        "error",
      );
    else trace("directory", "Directory and mailbox step confirmed.", "ok");
  }

  function retry() {
    setFailure(false);
    setRan(true);
    setRetried(true);
    trace("hr", "Retry started for the same event.");
    trace(
      "inventory",
      equipment
        ? "Inventory and equipment steps already done in the first run. Skipped, not repeated."
        : "Inventory step already done in the first run. Skipped, not repeated.",
    );
    trace("directory", "Directory and mailbox step confirmed on retry.", "ok");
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
            <option value="returning">Returning from temporary leave</option>
            <option value="leaving">Confirmed departure</option>
            <option value="future">Group removal before a future start</option>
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
          Simulate a directory outage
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
            Preparation preserved. A group removal alone does not establish that
            someone is leaving.
          </DemoStatus>
        ) : failure ? (
          <>
            <DemoStatus tone="warning">
              Partially completed. Inventory work is preserved, but the
              directory step needs follow-up. The run is not reported as fully
              successful.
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
            <dt>Return invitations go to</dt>
            <dd>The private address on file, only if equipment is assigned</dd>
          </div>
        </dl>
        <p className="demo-caption">
          This illustrates the control flow, not an actual employee operation.
        </p>
      </div>
    </div>
  );
}
