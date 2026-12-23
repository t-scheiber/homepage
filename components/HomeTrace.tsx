"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { useFocusRescue } from "@/lib/use-focus-rescue";
import ArrowIcon from "@/components/ArrowIcon";
import ShipmentArt from "@/components/ShipmentArt";

const stages = {
  editing: {
    step: 0,
    message:
      "A new hire needs a laptop. Check the postal code before you buy a shipping label.",
    action: "Check address",
  },
  blocked: {
    step: 0,
    message:
      "Shipment blocked. Austrian postal codes have four digits. No label was requested.",
    action: "Use a valid sample",
  },
  ready: {
    step: 1,
    message: "Address accepted. Prepare a sample label for the laptop.",
    action: "Prepare sample label",
  },
  labelled: {
    step: 2,
    message:
      "Label prepared. Further labels are locked. What if the carrier fails to reply?",
    action: "Simulate timeout",
  },
  uncertain: {
    step: 2,
    message:
      "The carrier timed out. Would you check for an existing label or retry the purchase?",
    action: "Find label",
  },
  prevented: {
    step: 2,
    message: "Retry blocked. Check for the first label so you don't pay twice.",
    action: "Find label",
  },
  reconciled: {
    step: 3,
    message:
      "The carrier found the original label. No second label was created.",
    action: "Start again",
  },
};

type Stage = keyof typeof stages;

export default function HomeTrace() {
  const [code, setCode] = useState("10");
  const [stage, setStage] = useState<Stage>("editing");
  const id = useId();
  const rootRef = useRef<HTMLElement>(null);
  useFocusRescue(rootRef);
  const { step, message, action } = stages[stage];
  const warning =
    stage === "blocked" || stage === "uncertain" || stage === "prevented";
  const packed = step >= 2;

  function reset() {
    setCode("10");
    setStage("editing");
  }

  function advance() {
    switch (stage) {
      case "editing":
        setStage(/^\d{4}$/.test(code.trim()) ? "ready" : "blocked");
        break;
      case "blocked":
        setCode("1020");
        setStage("editing");
        break;
      case "ready":
        setStage("labelled");
        break;
      case "labelled":
        setStage("uncertain");
        break;
      case "uncertain":
      case "prevented":
        setStage("reconciled");
        break;
      case "reconciled":
        reset();
    }
  }

  return (
    <section
      className="home-trace"
      aria-labelledby={`${id}-title`}
      data-stage={stage}
      data-packed={packed}
      data-warning={warning}
      ref={rootRef}
    >
      <div className="shipment-scene">
        <ShipmentArt postcode={packed ? code.trim() : ""} />
        <ol className="shipment-steps" aria-label="Shipment progress">
          {["Address", "Label", "Carrier"].map((label, index) => (
            <li
              key={label}
              aria-current={index === step ? "step" : undefined}
              data-done={index < step}
            >
              <span aria-hidden="true">
                {index < step ? (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="m3 8 3 3 7-7" pathLength="1" />
                  </svg>
                ) : (
                  index + 1
                )}
              </span>
              {label}
              {index < step && <span className="sr-only"> complete</span>}
            </li>
          ))}
        </ol>
      </div>
      <div className="shipment-controls">
        <div className="shipment-tools">
          <span>
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="8.5" />
              <path
                d="m8 6.5 5.5 3.5L8 13.5Z"
                fill="currentColor"
                strokeLinejoin="round"
              />
            </svg>
            Interactive demo
          </span>
          <button
            type="button"
            onClick={reset}
            disabled={stage === "editing" && code === "10"}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M3 9a7 7 0 1 1 2 6M3 3v6h6" />
            </svg>
            Reset
          </button>
        </div>
        <h2 id={`${id}-title`}>Shipping a laptop</h2>
        <p
          id={`${id}-status`}
          className="shipment-status"
          role="status"
          aria-atomic="true"
          tabIndex={-1}
          data-focus-target=""
        >
          <span key={stage}>{message}</span>
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            advance();
          }}
        >
          <label htmlFor={`${id}-code`} hidden={packed}>
            Austrian postal code
          </label>
          {packed && (
            <p className="shipment-destination">
              Destination · AT {code.trim()}
            </p>
          )}
          <div className="shipment-row">
            <input
              id={`${id}-code`}
              inputMode="numeric"
              autoComplete="off"
              value={code}
              disabled={packed}
              hidden={packed}
              aria-invalid={stage === "blocked"}
              aria-describedby={`${id}-status`}
              onChange={(event) => {
                setCode(event.target.value);
                setStage("editing");
              }}
            />
            <button
              type="submit"
              className="home-primary-action"
              aria-describedby={`${id}-status`}
            >
              {action} <ArrowIcon />
            </button>
            {stage === "uncertain" && (
              <button
                type="button"
                className="shipment-retry"
                onClick={() => setStage("prevented")}
              >
                Retry purchase
              </button>
            )}
          </div>
        </form>
        <div className="shipment-footer">
          <p>Fictional data. Runs in your browser.</p>
          <Link href="/workprojects/equipment-handover">
            Full demo <ArrowIcon />
          </Link>
        </div>
      </div>
    </section>
  );
}
