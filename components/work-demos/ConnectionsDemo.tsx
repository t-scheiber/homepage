"use client";

import { useState } from "react";
import { DemoHeading, DemoStatus, useTrace } from "./Shared";

type Connection = "disconnected" | "connected" | "revoked";

const migrationStages = [
  {
    label: "Read both formats",
    action: "Deploy dual read",
  },
  {
    label: "Re-encrypt legacy row",
    action: "Re-encrypt the legacy row",
  },
  {
    label: "Verify, then remove plaintext",
    action: "Verify and remove plaintext",
  },
];

export default function ConnectionsDemo() {
  const trace = useTrace();
  const [state, setState] = useState<Connection>("disconnected");
  const [synced, setSynced] = useState(false);
  const [refused, setRefused] = useState(false);
  const [stage, setStage] = useState(0);

  function connect() {
    setState("connected");
    setSynced(false);
    setRefused(false);
    trace("provider", "Consent granted for one scope: read selected pages.", "ok");
    trace("kms", "Refresh token encrypted with key version v2.", "ok");
    trace("broker", "Stored ciphertext only. The token is never shown or logged.", "info");
  }

  function sync() {
    setSynced(true);
    trace("script", "Asked the broker for a token as service identity page-sync.", "info");
    trace("broker", "Decrypted the refresh token and issued an access token that expires in 10 minutes.", "ok");
    trace("provider", "Returned three page titles to the script.", "ok");
  }

  function revoke() {
    setState("revoked");
    setSynced(false);
    trace("provider", "Grant revoked at the provider.", "ok");
    trace("broker", "Deleted the stored ciphertext and cleared the last sync result.", "warn");
  }

  function scriptRequest() {
    setRefused(true);
    trace("script", "Asked the broker for a token as service identity page-sync.", "info");
    trace("broker", "Refused: the connection was revoked. No token issued.", "error");
  }

  function migrate() {
    const next = stage + 1;
    setStage(next);
    if (next === 1) {
      trace("migration", "Stage 1: the broker reads encrypted and legacy plaintext rows.", "info");
      trace("migration", "Nothing rewritten yet. A rollback stays safe.", "ok");
    } else if (next === 2) {
      trace("kms", "Legacy row encrypted with key version v2.", "ok");
      trace("migration", "Plaintext column kept until the new value is verified.", "info");
    } else {
      trace("validator", "Decrypted the new ciphertext and matched it to the original.", "ok");
      trace("migration", "Plaintext removed. Only ciphertext remains.", "ok");
    }
  }

  const stored =
    state === "connected" ? "Ciphertext 9f2c…e41a" : state === "revoked" ? "Deleted" : "No row";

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
        <h4 className="demo-subheading">Broker storage row</h4>
        <dl className="demo-facts">
          <div>
            <dt>Scope</dt>
            <dd>Read selected pages</dd>
          </div>
          <div>
            <dt>Refresh token</dt>
            <dd>{stored}</dd>
          </div>
          <div>
            <dt>Key version</dt>
            <dd>{state === "connected" ? "v2" : "None"}</dd>
          </div>
          <div>
            <dt>Shown to people</dt>
            <dd>Never</dd>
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
          An interaction model, not a real OAuth sign-in. No token exists.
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
        <h4 className="demo-subheading">Legacy row migration</h4>
        <ol className="demo-steps">
          {migrationStages.map((item, index) => (
            <li key={item.label} data-complete={stage > index}>
              <span>{item.label}</span>
            </li>
          ))}
        </ol>
        {stage < migrationStages.length ? (
          <button className="demo-secondary" onClick={migrate}>
            {migrationStages[stage].action}
          </button>
        ) : (
          <p className="demo-caption">
            Migration finished. Each stage could be rolled back on its own.
          </p>
        )}
      </div>
    </div>
  );
}
