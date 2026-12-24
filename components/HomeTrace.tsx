"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { useFocusRescue } from "@/lib/use-focus-rescue";
import ArrowIcon from "@/components/ArrowIcon";
import ShipmentArt from "@/components/ShipmentArt";

import OnboardingChoices, {
  EquipmentOptions,
} from "@/components/OnboardingChoices";
import {
  joiners,
  cityFor,
  destinations,
  type Joiner,
  standardKit,
  describeKit,
} from "@/lib/onboarding";

const stages = {
  choosing: { step: 0, message: "", action: "Enter delivery address" },
  pickup: { step: 1, message: "", action: "Start again" },
  editing: {
    step: 0,
    message:
      "Try a fictional Austrian address. The demo checks the postal code against the city.",
    action: "Check address",
  },
  blocked: {
    step: 0,
    message:
      "Shipment blocked. Enter a street and match a four-digit postal code to its city. No label was requested.",
    action: "Use a valid sample",
  },
  ready: {
    step: 1,
    message:
      "Address accepted. Check the equipment list before preparing the label.",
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

const swissMessages: Partial<Record<Stage, string>> = {
  editing:
    "Try a fictional Swiss address. The demo checks the postal code against the city.",
  ready:
    "Address accepted. When IT creates the label, the app sends the customs declaration through the carrier API in the background.",
  labelled:
    "Sample label created and customs details sent. What if the carrier fails to reply?",
};

export default function HomeTrace() {
  const [person, setPerson] = useState(joiners[0]);
  const [kit, setKit] = useState(standardKit);
  const { laptop } = kit;
  const [street, setStreet] = useState("Example Street 12");
  const [city, setCity] = useState("Wien");
  const [code, setCode] = useState("1020");
  const [stage, setStage] = useState<Stage>("choosing");
  const id = useId();
  const rootRef = useRef<HTMLElement>(null);
  useFocusRescue(rootRef);
  const { step, message, action } = stages[stage];
  const warning =
    stage === "blocked" || stage === "uncertain" || stage === "prevented";
  const packed = step >= 2;
  const choosing = stage === "choosing";
  const destination = person.remote ? person.destination : undefined;
  const shipmentMessage =
    destination === "CH" ? (swissMessages[stage] ?? message) : message;
  const expectedCity = destination && cityFor(destination, code);
  const matches = expectedCity && expectedCity === city.trim();
  const steps = person.remote
    ? ["Address", "Label", "Carrier"]
    : ["Laptop", "Office pickup"];

  function restoreAddress(target: Joiner) {
    const sample = destinations[target.remote ? target.destination : "AT"];
    setStreet("Example Street 12");
    setCity(sample.cities[sample.postcode]);
    setCode(sample.postcode);
  }
  function changePerson(next: Joiner) {
    setPerson(next);
    setKit(standardKit);
    restoreAddress(next);
    setStage("choosing");
  }
  function reset() {
    changePerson(joiners[0]);
  }

  function advance() {
    switch (stage) {
      case "choosing":
        setStage(person.remote ? "editing" : "pickup");
        break;
      case "pickup":
        reset();
        break;
      case "editing":
        setStage(street.trim() && matches ? "ready" : "blocked");
        break;
      case "blocked":
        restoreAddress(person);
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
        {person.remote ? (
          <ShipmentArt postcode={packed ? code.trim() : ""} />
        ) : (
          <OfficeArt />
        )}
        <div className="handover-summary" aria-live="polite">
          <strong>
            {person.name} · {person.remote ? "Home delivery" : "Office pickup"}
          </strong>
          <p>{describeKit(kit).join(" · ")}</p>
        </div>
        <ol className="shipment-steps" aria-label="Handover progress">
          {steps.map((label, index) => (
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
            disabled={choosing && person === joiners[0] && kit === standardKit}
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
        <h2 id={`${id}-title`}>A laptop for day one</h2>
        {choosing && (
          <OnboardingChoices
            person={person}
            laptop={laptop}
            onPerson={changePerson}
            onLaptop={(model) => setKit({ ...kit, laptop: model })}
          />
        )}
        {((choosing && !person.remote) || stage === "ready") && (
          <EquipmentOptions
            kit={kit}
            onChange={setKit}
            remote={person.remote}
          />
        )}
        <p
          id={`${id}-status`}
          className={choosing ? "sr-only" : "shipment-status"}
          role="status"
          aria-atomic="true"
          tabIndex={-1}
          data-focus-target=""
        >
          <span key={stage}>
            {stage === "pickup"
              ? `IT will have a ${laptop} with a ${kit.layout} keyboard and charger ready for ${person.name} at the office.`
              : shipmentMessage}
          </span>
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            advance();
          }}
        >
          {person.remote && !choosing && !packed && stage !== "ready" && (
            <div className="shipment-address">
              <label>
                Street and number
                <input
                  autoComplete="off"
                  value={street}
                  aria-invalid={stage === "blocked" && !street.trim()}
                  onChange={(event) => {
                    setStreet(event.target.value);
                    setStage("editing");
                  }}
                />
              </label>
              <label>
                City
                <input
                  autoComplete="off"
                  value={city}
                  aria-invalid={stage === "blocked" && !matches}
                  onChange={(event) => {
                    setCity(event.target.value);
                    setStage("editing");
                  }}
                />
              </label>
              <label>
                Postal code
                <input
                  inputMode="numeric"
                  autoComplete="off"
                  value={code}
                  aria-invalid={stage === "blocked" && !expectedCity}
                  aria-describedby={`${id}-status`}
                  onChange={(event) => {
                    setCode(event.target.value);
                    setStage("editing");
                  }}
                />
              </label>
            </div>
          )}
          {packed && (
            <p className="shipment-destination">
              Destination · {destination} {code.trim()} {city.trim()}
            </p>
          )}
          <div className="shipment-row">
            <button
              type="submit"
              className="home-primary-action"
              aria-describedby={`${id}-status`}
            >
              {choosing && !person.remote ? "Request office pickup" : action}{" "}
              <ArrowIcon />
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
          {!choosing && !packed && person.remote && (
            <button
              className="change-laptop"
              type="button"
              onClick={() => {
                setStage(stage === "ready" ? "editing" : "choosing");
              }}
            >
              {stage === "ready"
                ? "Edit delivery address"
                : "Change new joiner or laptop"}
            </button>
          )}
        </form>
        <div className="shipment-footer">
          <p>Fictional profiles and rules. Runs locally.</p>
          <Link href="/workprojects/equipment-handover">
            Full demo <ArrowIcon />
          </Link>
        </div>
      </div>
    </section>
  );
}

function OfficeArt() {
  return (
    <svg
      className="shipment-art"
      viewBox="0 0 480 262"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M56 202h368M109 203v32m261-32v32M93 214h294" />
      <path d="M110 202V38h105v53m-53-53v52M110 71h105" opacity=".45" />
      <path d="M113 202h-26l-6-44h38z" fill="var(--art-mid)" />
      <path
        d="M100 158q-35-16-34-47 32 6 34 47 0-58 23-61 8 36-23 61Z"
        fill="var(--art-light)"
      />
      <rect
        x="154"
        y="86"
        width="172"
        height="108"
        rx="8"
        fill="var(--art-mid)"
      />
      <rect
        x="162"
        y="94"
        width="156"
        height="92"
        rx="3"
        fill="var(--art-paper)"
      />
      <path d="M139 191h202l-8 11H147Z" fill="var(--art-light)" />
      <circle cx="240" cy="140" r="26" fill="var(--art-light)" />
      <path d="m228 141 8 8 16-18" strokeWidth="4" />
      <path
        d="M362 202v-36h32v36m0-31h4a11 11 0 010 22h-4"
        fill="var(--art-mid)"
      />
    </svg>
  );
}
