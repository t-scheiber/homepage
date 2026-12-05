"use client";

import { useState } from "react";
import { DemoHeading, DemoStatus, useTrace } from "./Shared";

// Fictional carrier lookup: postal code to the city the carrier expects.
const carrierCities: Record<string, string> = {
  "1010": "Wien",
  "1020": "Wien",
  "5760": "Saalfelden",
  "8010": "Graz",
};
const CLAIM = "label:EQUIP-104";
const LABEL = "SAMPLE-LBL-0417";

type Stage =
  | "editing"
  | "blocked"
  | "unknown"
  | "mismatch"
  | "checked"
  | "queued"
  | "labelled"
  | "uncertain"
  | "reconciled";

export default function EquipmentDemo() {
  const trace = useTrace();
  const [postcode, setPostcode] = useState("1020");
  const [city, setCity] = useState("Graz");
  const [timeout, setTimeoutOption] = useState(false);
  const [stage, setStage] = useState<Stage>("editing");
  const [retryRefused, setRetryRefused] = useState(false);
  const code = postcode.trim();
  const expected = carrierCities[code];
  const submitted = ["queued", "labelled", "uncertain", "reconciled"].includes(
    stage,
  );
  const labelTaken = ["labelled", "uncertain", "reconciled"].includes(stage);

  function edit(update: () => void) {
    update();
    if (stage !== "editing") {
      trace("form", "Field edited. The earlier check result was cleared.");
      setStage("editing");
    }
  }

  function check() {
    if (!/^\d{4}$/.test(code)) {
      trace(
        "form",
        `Postal code "${code}" fails the four-digit format check. No carrier lookup was sent.`,
        "warn",
      );
      setStage("blocked");
      return;
    }
    if (!expected) {
      trace("carrier", `Address lookup: ${code} is not a known postal code.`, "warn");
      setStage("unknown");
      return;
    }
    if (expected !== city.trim()) {
      trace(
        "carrier",
        `Address lookup: ${code} belongs to ${expected}, not ${city.trim() || "an empty city"}.`,
        "warn",
      );
      trace("form", `Submit held until the address matches. Suggested: ${code} ${expected}.`);
      setStage("mismatch");
      return;
    }
    trace("carrier", `Address lookup: ${code} ${expected} confirmed.`, "ok");
    setStage("checked");
  }

  function applySuggestion() {
    setCity(expected);
    trace("form", `City set to ${expected} from the carrier suggestion.`);
    trace("carrier", `Address lookup: ${code} ${expected} confirmed.`, "ok");
    setStage("checked");
  }

  function submit() {
    trace("server", `Rechecked ${code} ${city.trim()} with the carrier before saving.`, "ok");
    trace("queue", "Helpdesk request EQUIP-104 queued for IT.");
    setStage("queued");
  }

  function buyLabel() {
    trace("worker", `Claim ${CLAIM} acquired by attempt 1.`);
    if (timeout) {
      trace(
        "carrier",
        "Label request timed out. The label may or may not exist.",
        "warn",
      );
      trace(
        "worker",
        "Claim kept as outcome unknown. It is not released and not retried automatically.",
        "warn",
      );
      setStage("uncertain");
    } else {
      trace("carrier", `Label created: ${LABEL}.`, "ok");
      trace("worker", "Claim completed. Later attempts return the stored label.");
      setStage("labelled");
    }
  }

  function retry() {
    trace(
      "worker",
      `Retry refused: ${CLAIM} is held by attempt 1 with an unknown outcome.`,
      "error",
    );
    trace("worker", "Reconcile first, so a second billable label can't be bought.");
    setRetryRefused(true);
  }

  function reconcile() {
    trace("carrier", `Lookup by shipment reference EQUIP-104 found ${LABEL}.`, "ok");
    trace("worker", "Claim completed with the existing label. Labels bought: 1.", "ok");
    setStage("reconciled");
  }

  return (
    <div className="demo-split">
      <div className="demo-main">
        <DemoHeading
          title="Prepare an equipment shipment"
          detail="Sample request EQUIP-104 · Alex Morgan"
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
            <strong>14-inch laptop</strong>
            <span>One device · New starter</span>
          </div>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!submitted) check();
          }}
        >
          <div className="demo-field">
            <label htmlFor="equipment-street">Delivery address</label>
            <input id="equipment-street" value="Example Street 12" readOnly />
            <small>Fictional address in Austria</small>
          </div>
          <div className="demo-field-row">
            <div className="demo-field">
              <label htmlFor="equipment-postcode">Postal code</label>
              <input
                id="equipment-postcode"
                value={postcode}
                onChange={(event) => {
                  const value = event.target.value;
                  edit(() => setPostcode(value));
                }}
                disabled={submitted}
                inputMode="numeric"
                autoComplete="off"
                maxLength={12}
                aria-invalid={stage === "blocked" || stage === "unknown"}
                aria-describedby="postcode-help"
              />
            </div>
            <div className="demo-field">
              <label htmlFor="equipment-city">City</label>
              <input
                id="equipment-city"
                value={city}
                onChange={(event) => {
                  const value = event.target.value;
                  edit(() => setCity(value));
                }}
                disabled={submitted}
                autoComplete="off"
                aria-invalid={stage === "mismatch"}
                aria-describedby="postcode-help"
              />
            </div>
          </div>
          <small id="postcode-help" className="demo-caption">
            The form asks the carrier whether postal code and city belong
            together. Austrian postal codes have four digits.
          </small>
          <div className="demo-actions">
            <button className="demo-button" type="submit" disabled={submitted}>
              Check address
            </button>
            {stage === "mismatch" && (
              <button
                className="demo-secondary"
                type="button"
                onClick={applySuggestion}
              >
                Use suggestion
              </button>
            )}
            {(stage === "blocked" || stage === "unknown") && (
              <button
                className="demo-link-button"
                type="button"
                onClick={() => {
                  setPostcode("1020");
                  trace("form", "Postal code restored to the sample value 1020.");
                  setStage("editing");
                }}
              >
                Restore sample postal code
              </button>
            )}
            {stage === "checked" && (
              <button className="demo-secondary" type="button" onClick={submit}>
                Submit request
              </button>
            )}
          </div>
        </form>
        {stage === "editing" && (
          <DemoStatus>
            Check the address. The sample starts with a city that does not
            match its postal code.
          </DemoStatus>
        )}
        {stage === "blocked" && (
          <DemoStatus tone="warning">
            Shipment blocked. The postal code must contain four digits. No
            label was requested.
          </DemoStatus>
        )}
        {stage === "unknown" && (
          <DemoStatus tone="warning">
            Shipment blocked. The carrier does not recognise this postal code.
            No label was requested.
          </DemoStatus>
        )}
        {stage === "mismatch" && (
          <DemoStatus tone="warning">
            {`Postal code ${code} belongs to ${expected}. Use the suggestion or correct the city before submitting.`}
          </DemoStatus>
        )}
        {stage === "checked" && (
          <DemoStatus tone="success">
            Address confirmed in the form. Submit the request to queue it for
            IT.
          </DemoStatus>
        )}
      </div>
      <div className="demo-aside">
        <h4>Shipment state</h4>
        <ol className="demo-steps">
          <li data-complete={stage === "checked" || submitted}>
            <span>Address checked in the form</span>
          </li>
          <li data-complete={submitted}>
            <span>Rechecked on the server</span>
          </li>
          <li data-complete={stage === "labelled" || stage === "reconciled"}>
            <span>Label recorded</span>
          </li>
        </ol>
        <label className="demo-check">
          <input
            type="checkbox"
            checked={timeout}
            disabled={labelTaken}
            onChange={(event) => setTimeoutOption(event.target.checked)}
          />
          Simulate a carrier timeout
        </label>
        {stage === "queued" && (
          <DemoStatus>
            Request queued for IT. The server checked the address again before
            creating the helpdesk request.
          </DemoStatus>
        )}
        {stage === "labelled" && (
          <DemoStatus tone="success">
            Sample label bought and recorded on the claim. Further label
            purchases for this shipment are locked.
          </DemoStatus>
        )}
        {stage === "uncertain" && (
          <DemoStatus tone="warning">
            {retryRefused
              ? "Retry refused. The carrier outcome is still unknown and the claim is held. Reconcile the first attempt."
              : "Carrier outcome unknown. The claim stays held, so no second label can be bought until the first attempt is reconciled."}
          </DemoStatus>
        )}
        {stage === "reconciled" && (
          <DemoStatus tone="success">
            {`The carrier lookup found ${LABEL} from the first attempt. It is recorded on the claim; no second label was bought.`}
          </DemoStatus>
        )}
        <button
          className="demo-button"
          disabled={stage !== "queued"}
          onClick={buyLabel}
        >
          Buy sample label
        </button>
        {stage === "uncertain" && (
          <div className="demo-actions">
            <button className="demo-secondary" onClick={retry}>
              Retry label purchase
            </button>
            <button className="demo-button" onClick={reconcile}>
              Reconcile with carrier
            </button>
          </div>
        )}
        <p className="demo-caption">
          IT buys the label after the request arrives. No carrier is called in
          this demo.
        </p>
      </div>
    </div>
  );
}
