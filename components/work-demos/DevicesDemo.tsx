"use client";

import { useState } from "react";
import { DemoHeading, DemoStatus, useTrace } from "./Shared";

type Stage = "off" | "booted" | "enrolled" | "apps" | "ready";
type AppState = "waiting" | "done" | "failed";

const APPS = ["Browser", "PDF viewer", "Team chat", "Sketchpad"];
const FAILING_APP = "Sketchpad";

export default function DevicesDemo() {
  const trace = useTrace();
  const [stage, setStage] = useState<Stage>("off");
  const [signIn, setSignIn] = useState<"work" | "personal">("work");
  const [refused, setRefused] = useState(false);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [apps, setApps] = useState<Record<string, AppState> | null>(null);
  const [retried, setRetried] = useState(false);

  const appsFailed = apps !== null && Object.values(apps).includes("failed");
  const appsDone =
    apps !== null && Object.values(apps).every((state) => state === "done");

  function powerOn() {
    setStage("booted");
    trace("boot", "Network boot request from the sample laptop.");
    trace(
      "boot",
      "Loaded a sample installer over the network.",
      "ok",
    );
  }

  function continueSetup() {
    if (signIn === "personal") {
      setRefused(true);
      trace("login", "Personal or local account setup requested.");
      trace(
        "login",
        "Choose the sample work account to continue.",
        "warn",
      );
      return;
    }
    setRefused(false);
    setStage("enrolled");
    trace(
      "login",
      "Work account alex.morgan@example.com signed in. Setup can continue.",
      "ok",
    );
    trace(
      "installer",
      "Loaded the four apps selected for this example.",
    );
  }

  function installApps() {
    const result: Record<string, AppState> = {};
    for (const app of APPS)
      result[app] = simulateFailure && app === FAILING_APP ? "failed" : "done";
    setApps(result);
    trace("installer", `Installing ${APPS.length} required apps during setup.`);
    if (simulateFailure) {
      trace(
        "app",
        "Sketchpad: installer exit code 1603. Detection rule did not find sketchpad.exe.",
        "error",
      );
      trace(
        "installer",
        "Other apps continued: browser, PDF viewer and team chat installed.",
        "ok",
      );
    } else {
      setStage("apps");
      trace(
        "app",
        "Detection rules confirmed all four apps. Install log written for each one.",
        "ok",
      );
    }
  }

  function retryFailed() {
    setApps((current) =>
      current ? { ...current, [FAILING_APP]: "done" } : current,
    );
    setRetried(true);
    setStage("apps");
    trace(
      "installer",
      "Retrying Sketchpad only. Installed apps are not reinstalled.",
    );
    trace(
      "app",
      "Detection rule found sketchpad.exe version 4.2. Marked as installed.",
      "ok",
    );
  }

  function runScripts() {
    setStage("ready");
    trace(
      "script",
      "System setup: language, time zone and device name applied.",
      "ok",
    );
    trace(
      "script",
      "User setup: defaults and shortcuts applied. Log kept for troubleshooting.",
      "ok",
    );
  }

  const enrolled = stage === "enrolled" || stage === "apps" || stage === "ready";

  return (
    <div className="demo-split">
      <div className="demo-main">
        <DemoHeading
          title="Set up a laptop without a USB stick"
          detail="Sample laptop · New starter Alex Morgan · Windows"
        />
        <div className="demo-item">
          <svg
            viewBox="0 0 64 48"
            width="64"
            height="48"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <rect x="10" y="4" width="44" height="30" rx="3" />
            <path d="M4 38h56l-4 6H8l-4-6Z" />
          </svg>
          <div>
            <strong>Factory-fresh laptop</strong>
            <span>Connected to the office network by cable</span>
          </div>
        </div>
        <button
          className="demo-button"
          disabled={stage !== "off"}
          onClick={powerOn}
        >
          Power on sample laptop
        </button>

        {stage !== "off" && (
          <fieldset className="demo-options" disabled={enrolled}>
            <legend>Sign-in during setup</legend>
            {(
              [
                ["work", "Work account"],
                ["personal", "Personal or local account"],
              ] as const
            ).map(([value, label]) => (
              <label key={value} data-selected={signIn === value}>
                <input
                  type="radio"
                  name="devices-signin"
                  value={value}
                  checked={signIn === value}
                  onChange={() => {
                    setSignIn(value);
                    setRefused(false);
                  }}
                />
                {label}
              </label>
            ))}
          </fieldset>
        )}
        {stage === "booted" && (
          <button className="demo-button" onClick={continueSetup}>
            Continue setup
          </button>
        )}

        {enrolled && (
          <>
            <label className="demo-check">
              <input
                type="checkbox"
                checked={simulateFailure}
                disabled={apps !== null}
                onChange={(event) => setSimulateFailure(event.target.checked)}
              />
              Simulate an app install failure
            </label>
            <button
              className="demo-button"
              disabled={apps !== null}
              onClick={installApps}
            >
              Install required apps
            </button>
          </>
        )}

        {apps && (
          <ol className="demo-run-list" aria-label="Required apps">
            {APPS.map((app) => (
              <li key={app} data-state={apps[app]}>
                <span className="demo-run-indicator" aria-hidden="true" />
                <div>
                  <strong>{app}</strong>
                  <span>
                    {apps[app] === "failed"
                      ? "Install failed · Detection rule did not find the app"
                      : app === FAILING_APP && retried
                        ? "Installed on retry · Detection rule passed"
                        : "Installed · Detection rule passed"}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        )}
        {appsFailed && (
          <pre
            className="demo-code demo-log"
            role="region"
            aria-label="Sketchpad install log"
            tabIndex={0}
          >
            <code>
              {
                "Sketchpad 4.2 · install\nexit code   1603\ndetection   file sketchpad.exe not found\nresult      failed, other apps continue"
              }
            </code>
          </pre>
        )}
      </div>
      <div className="demo-aside">
        <h4>Setup progress</h4>
        <ol className="demo-steps">
          <li data-complete={stage !== "off"}>Network boot</li>
          <li data-complete={enrolled}>Work-account sign-in</li>
          <li data-complete={appsDone}>Required apps</li>
          <li data-complete={stage === "ready"}>Setup scripts</li>
        </ol>
        {stage === "off" ? (
          <DemoStatus>
            Power on the sample laptop to start a network boot.
          </DemoStatus>
        ) : stage === "booted" && refused ? (
          <DemoStatus tone="warning">
            Setup stopped. Only a work account can continue. Personal and local
            setup are not offered on company laptops.
          </DemoStatus>
        ) : stage === "booted" ? (
          <DemoStatus>
            Current installer loaded over the network. Choose how the laptop
            signs in.
          </DemoStatus>
        ) : stage === "enrolled" && appsFailed ? (
          <DemoStatus tone="warning">
            One app failed and the others installed. Read the log, then retry
            only the failed app.
          </DemoStatus>
        ) : stage === "enrolled" ? (
          <DemoStatus tone="success">
            Signed in with a work account. Required apps can install now.
          </DemoStatus>
        ) : stage === "apps" ? (
          <DemoStatus tone="success">
            All required apps installed. Run the setup scripts to finish.
          </DemoStatus>
        ) : (
          <DemoStatus tone="success">
            Laptop ready for Alex Morgan. This is a sample; no device was
            enrolled.
          </DemoStatus>
        )}
        {appsFailed && (
          <button className="demo-secondary" onClick={retryFailed}>
            Retry failed app
          </button>
        )}
        {stage === "apps" && (
          <button className="demo-button" onClick={runScripts}>
            Run setup scripts
          </button>
        )}
        <p className="demo-caption">
          Windows provisioning only. The boot server, sign-in and app installs
          are simulated in your browser.
        </p>
      </div>
    </div>
  );
}
