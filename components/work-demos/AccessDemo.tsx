"use client";

import { useState } from "react";
import { DemoHeading, DemoStatus, useTrace } from "./Shared";

type State = "draft" | "pending" | "approved" | "rejected";
const GUEST = "jamie@partner.example";

export default function AccessDemo() {
  const trace = useTrace();
  const [flow, setFlow] = useState<"before" | "after">("after");
  const [guestType, setGuestType] = useState<"new" | "existing">("new");
  const [resource, setResource] = useState("Project Orion / Design handoff");
  const [permission, setPermission] = useState("Read");
  const [state, setState] = useState<State>("draft");
  const [followed, setFollowed] = useState(false);
  const fixed = flow === "after";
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
    if (!fixed) {
      trace("graph", `${permission} permission granted on ${resource}.`);
      trace(
        "mailer",
        "Generic invitation sent. Its link points at the request form, not the folder.",
        "warn",
      );
      return;
    }
    trace(
      "graph",
      guestType === "new"
        ? `Guest ${GUEST} created without a separate invitation email.`
        : `Existing guest ${GUEST} found. No new account created.`,
    );
    trace(
      "graph",
      `${permission} permission granted, then read back: ${access} access confirmed.`,
      "ok",
    );
    trace(
      "mailer",
      guestType === "new"
        ? "One access-ready email sent with the redemption link and the folder link."
        : "One access-ready email sent with the direct folder link.",
      "ok",
    );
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
    if (fixed)
      trace(
        "graph",
        guestType === "new"
          ? "Guest redeemed the invitation and landed on the folder."
          : "Guest opened the folder directly.",
        "ok",
      );
    else {
      trace("app", "Guest link opened the request form again.", "warn");
      trace(
        "app",
        "Duplicate request REQ-1043 submitted by the guest for access they already have.",
        "error",
      );
    }
  }

  const email = fixed
    ? guestType === "new"
      ? `Your ${access} access to ${resource} is ready. 1. Accept the guest invitation. 2. Open the folder.`
      : `Your ${access} access to ${resource} is ready. Open the folder.`
    : "You have been invited to collaborate. Open the link to continue.";

  return (
    <div className="demo-split">
      <div className="demo-main">
        <DemoHeading
          title="Request access for a partner"
          detail="Example request · External collaboration"
        />
        <fieldset className="demo-options" disabled={!draft}>
          <legend>Flow version</legend>
          {(
            [
              ["before", "Before the fix"],
              ["after", "After the fix"],
            ] as const
          ).map(([value, label]) => (
            <label key={value} data-selected={flow === value}>
              <input
                type="radio"
                name="access-flow"
                value={value}
                checked={flow === value}
                onChange={() => setFlow(value)}
              />
              {label}
            </label>
          ))}
        </fieldset>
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
          <li data-complete={state === "approved" && fixed}>
            Access read back
          </li>
        </ol>
        <DemoStatus
          tone={
            state === "approved"
              ? !fixed && followed
                ? "warning"
                : "success"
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
                : followed && fixed
                  ? `The link opened ${resource} directly. No second request was needed. No real permissions changed.`
                  : followed
                    ? "The link opened the request form again, so the guest filed a duplicate request. No real permissions changed."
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
                {fixed ? "Access ready" : "Generic invitation"} · to {GUEST}
              </strong>
              <p>{email}</p>
              <span>
                {fixed
                  ? guestType === "new"
                    ? "Links: redemption, then folder"
                    : "Link: folder"
                  : "Link: request form"}
              </span>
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
