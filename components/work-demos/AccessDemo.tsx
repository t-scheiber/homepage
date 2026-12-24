"use client";

import { useState } from "react";
import { DemoHeading, DemoStatus, useTrace } from "./Shared";

type State = "draft" | "pending" | "approved" | "rejected";
const GUEST = "jamie@partner.example";

export default function AccessDemo() {
  const trace = useTrace();
  const [guestType, setGuestType] = useState<"new" | "existing">("new");
  const [resource, setResource] = useState("Project Orion / Design handoff");
  const [permission, setPermission] = useState("Read");
  const [state, setState] = useState<State>("draft");
  const [followed, setFollowed] = useState(false);

  const draft = state === "draft";
  const access = permission.toLowerCase();

  function submit() {
    setState("pending");
    trace("app", "Request REQ-1042 stored as pending.");
    trace("app", `Folder path resolved: ${resource}.`, "ok");
    trace("flow", "Approval request sent to the resource owner.");
  }

  function approve() {
    setState("approved");
    trace("flow", "Approval recorded by the resource owner.", "ok");
    trace("folder", `${permission} access approved for ${GUEST}.`, "ok");
    trace("preview", "The invitation is ready to preview.", "ok");
  }

  function reject() {
    setState("rejected");
    trace("flow", "Rejection recorded by the resource owner.", "warn");
    trace(
      "mailer",
      "Requester notified of the rejection. The guest was not contacted.",
    );
  }

  function follow() {
    setFollowed(true);
    trace("folder", `Opened ${resource} with ${access} access.`, "ok");
  }

  const email =
    guestType === "new"
      ? `Welcome, Jamie. Open ${resource} to get started with ${access} access.`
      : `Your ${access} access to ${resource} is ready. Open the folder.`;

  return (
    <div className="demo-split">
      <div className="demo-main">
        <DemoHeading
          title="Request access for a partner"
          detail="Example request · External collaboration"
        />
        <div className="demo-field">
          <label htmlFor="access-resource">Shared resource</label>
          <select
            id="access-resource"
            value={resource}
            disabled={!draft}
            onChange={(event) => setResource(event.target.value)}
          >
            <option>Project Orion / Design handoff</option>
            <option>Project Cedar / Partner documents</option>
          </select>
        </div>
        <div className="demo-field">
          <label htmlFor="access-guest">Guest</label>
          <input id="access-guest" value={GUEST} readOnly />
        </div>
        <fieldset className="demo-options" disabled={!draft}>
          <legend>Guest account</legend>
          {(
            [
              ["new", "New guest"],
              ["existing", "Existing guest"],
            ] as const
          ).map(([value, label]) => (
            <label key={value} data-selected={guestType === value}>
              <input
                type="radio"
                name="access-guest-type"
                value={value}
                checked={guestType === value}
                onChange={() => setGuestType(value)}
              />
              {label}
            </label>
          ))}
        </fieldset>
        <fieldset className="demo-options" disabled={!draft}>
          <legend>Requested permission</legend>
          {["Read", "Edit"].map((value) => (
            <label key={value} data-selected={permission === value}>
              <input
                type="radio"
                name="access-permission"
                value={value}
                checked={permission === value}
                onChange={() => setPermission(value)}
              />
              {value}
            </label>
          ))}
        </fieldset>
        <button className="demo-button" disabled={!draft} onClick={submit}>
          Submit sample request
        </button>
      </div>
      <div className="demo-aside">
        <h4>Approval trail</h4>
        <ol className="demo-steps">
          <li data-complete={!draft}>Request submitted</li>
          <li data-complete={state === "approved" || state === "rejected"}>
            Decision recorded
          </li>
          <li data-complete={state === "approved"}>Access granted</li>
          <li data-complete={followed}>Folder opened</li>
        </ol>
        <DemoStatus
          tone={
            state === "approved"
              ? "success"
              : state === "rejected"
                ? "warning"
                : "neutral"
          }
        >
          {state === "draft"
            ? "No access has been requested."
            : state === "pending"
              ? "Pending approval. Submitting the form has not granted any access."
              : state === "rejected"
                ? "Sample request rejected. Access remains ungranted. The requester was notified."
                : followed
                  ? `The link opened ${resource} directly. No real permissions changed.`
                  : `Sample approval recorded: ${access} access to ${resource}. No real permissions changed.`}
        </DemoStatus>
        {state === "pending" && (
          <div className="demo-actions">
            <button className="demo-button" onClick={approve}>
              Simulate approval
            </button>
            <button className="demo-secondary" onClick={reject}>
              Simulate rejection
            </button>
          </div>
        )}
        {state === "approved" && (
          <>
            <div className="demo-email">
              <strong>
                {guestType === "new" ? "Welcome" : "Access ready"} · to {GUEST}
              </strong>
              <p>{email}</p>
              <span>Folder link · {resource}</span>
            </div>
            <button
              className="demo-secondary"
              disabled={followed}
              onClick={follow}
            >
              Follow the guest&apos;s link
            </button>
          </>
        )}
        <p className="demo-caption">
          You play the requester, the reviewer and the guest here. Those are
          separate people in the workflow.
        </p>
      </div>
    </div>
  );
}
