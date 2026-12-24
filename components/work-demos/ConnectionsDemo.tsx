"use client";

import { useState } from "react";
import { DemoHeading, DemoStatus, useTrace } from "./Shared";

type Connection = "disconnected" | "connected" | "revoked";

export default function ConnectionsDemo() {
  const trace = useTrace();
  const [state, setState] = useState<Connection>("disconnected");
  const [synced, setSynced] = useState(false);
  const [refused, setRefused] = useState(false);

  function connect() {
    setState("connected");
    setSynced(false);
    setRefused(false);
    trace(
      "provider",
      "Consent granted for one scope: read selected pages.",
      "ok",
    );
    trace("broker", "Connection ready for a read-only sync.", "ok");
  }

  function sync() {
    setSynced(true);
    trace("script", "Requested temporary access to page titles.", "info");
    trace("broker", "Allowed read access for this sync.", "ok");
    trace("provider", "Returned three page titles to the script.", "ok");
  }

  function revoke() {
    setState("revoked");
    setSynced(false);
    trace("provider", "Grant revoked at the provider.", "ok");
    trace(
      "broker",
      "Cleared the last sync result and blocked new requests.",
      "warn",
    );
  }

  function scriptRequest() {
    setRefused(true);
    trace("script", "Requested temporary access to page titles.", "info");
    trace(
      "broker",
      "Refused: the connection was revoked. No token issued.",
      "error",
    );
  }

  return (
    <div className="demo-split">
      <div className="demo-main">
        <DemoHeading
          title="Connect a tool through the token broker"
          detail="Example provider · Knowledge workspace"
        />
        <div className="demo-connection">
          <span className="demo-connection-icon" aria-hidden="true">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <path d="M7 8h10M7 12h10M7 16h6" />
            </svg>
          </span>
          <div>
            <strong>Orion knowledge space</strong>
            <p>Fictional provider and consent screen</p>
          </div>
          <span className="demo-state-label">
            {state === "connected"
              ? "Connected"
              : state === "revoked"
                ? "Revoked"
                : "Not connected"}
          </span>
        </div>
        <h4 className="demo-subheading">Sample permissions</h4>
        <dl className="demo-facts">
          <div>
            <dt>Scope</dt>
            <dd>Read selected pages</dd>
          </div>
          <div>
            <dt>Duration</dt>
            <dd>One sync at a time</dd>
          </div>
          <div>
            <dt>Editing pages</dt>
            <dd>Never allowed</dd>
          </div>
        </dl>
        {state !== "connected" ? (
          <button className="demo-button" onClick={connect}>
            Connect sample workspace
          </button>
        ) : (
          <button className="demo-secondary" onClick={revoke}>
            Revoke sample connection
          </button>
        )}
        <p className="demo-caption">
          This simulation uses no real account or credentials.
        </p>
      </div>
      <div className="demo-aside">
        <h4>A script depends on this access</h4>
        <p>
          The script never holds the refresh token. It asks the broker for a
          short-lived token each run.
        </p>
        <button
          className="demo-button"
          disabled={state !== "connected"}
          onClick={sync}
        >
          Run sample sync
        </button>
        <DemoStatus
          tone={
            state === "revoked" ? "warning" : synced ? "success" : "neutral"
          }
        >
          {state === "revoked"
            ? refused
              ? "Connection revoked. The broker refused the script's token request."
              : "Connection revoked. The sync is disabled and the previous sample result has been cleared."
            : synced
              ? "Sample sync complete. Three fictional page titles are available below."
              : state === "connected"
                ? "Connection available. You can run the sample task."
                : "Connect the workspace to enable this task."}
        </DemoStatus>
        {state === "revoked" && !refused && (
          <button className="demo-secondary" onClick={scriptRequest}>
            Let the script ask anyway
          </button>
        )}
        {synced && (
          <ul className="demo-document-list">
            <li>Getting started</li>
            <li>Project notes</li>
            <li>Release checklist</li>
          </ul>
        )}
      </div>
    </div>
  );
}
