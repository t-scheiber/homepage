"use client";

import { useState } from "react";
import { DemoHeading, DemoStatus, useTrace } from "./Shared";

import OnboardingChoices, {
  EquipmentOptions,
} from "@/components/OnboardingChoices";
import {
  cityFor,
  destinations,
  joiners,
  laptopDecision,
  type Joiner,
  describeKit,
  standardKit,
} from "@/lib/onboarding";

const CLAIM = "label:EQUIP-104";
const LABEL = "SAMPLE-LBL-0417";

type Stage =
  | "editing"
  | "missing"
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
  const [person, setPerson] = useState(joiners[0]);
  const [kit, setKit] = useState(standardKit);
  const { laptop } = kit;
  const [street, setStreet] = useState("Example Street 12");
  const [postcode, setPostcode] = useState("1020");
  const [city, setCity] = useState("Graz");
  const [timeout, setTimeoutOption] = useState(false);
  const [stage, setStage] = useState<Stage>("editing");
  const [retryRefused, setRetryRefused] = useState(false);
  const code = postcode.trim();
  const destination = person.remote ? person.destination : undefined;
  const expected = destination && cityFor(destination, code);
  const swiss = destination === "CH";
  const recorded = stage === "labelled" || stage === "reconciled";
  const submitted = ["queued", "labelled", "uncertain", "reconciled"].includes(
    stage,
  );
  const labelTaken = ["labelled", "uncertain", "reconciled"].includes(stage);

  function changePerson(next: Joiner) {
    setPerson(next);
    setKit(standardKit);
    setStreet("Example Street 12");
    const sample = destinations[next.remote ? next.destination : "AT"];
    setPostcode(sample.postcode);
    // The Austrian example starts with an intentional mismatch.
    setCity(
      next.remote && next.destination === "CH"
        ? sample.cities[sample.postcode]
        : "Graz",
    );
    setStage("editing");
    setRetryRefused(false);
    setTimeoutOption(false);
    const decision = laptopDecision(next);
    trace(
      "HR",
      `${next.name}, ${next.department}. New sample request. ${decision.reason} ${decision.delivery}`,
    );
  }

  function edit(update: () => void) {
    update();
    if (stage !== "editing") {
      trace("form", "Field edited. The earlier check result was cleared.");
      setStage("editing");
    }
  }

  function check() {
    if (!street.trim()) {
      setStage("missing");
      trace(
        "form",
        "A street and house number are needed for home delivery.",
        "warn",
      );
      return;
    }
    if (!/^\d{4}$/.test(code)) {
      trace(
        "form",
        "The postal code must have four digits. No carrier lookup was sent.",
        "warn",
      );
      setStage("blocked");
      return;
    }
    if (!expected) {
      trace(
        "carrier",
        `Address lookup: ${code} is not a known postal code.`,
        "warn",
      );
      setStage("unknown");
      return;
    }
    if (expected !== city.trim()) {
      trace(
        "carrier",
        `Address lookup: ${code} belongs to ${expected}, not ${city.trim() || "an empty city"}.`,
        "warn",
      );
      trace(
        "form",
        `Submit held until the address matches. Suggested: ${code} ${expected}.`,
      );
      setStage("mismatch");
      return;
    }
    trace("carrier", `Address lookup: ${code} ${expected} confirmed.`, "ok");
    setStage("checked");
  }

  function applySuggestion() {
    if (!expected) return;
    setCity(expected);
    trace("form", `City set to ${expected} from the carrier suggestion.`);
    trace("carrier", `Address lookup: ${code} ${expected} confirmed.`, "ok");
    setStage("checked");
  }

  function submit() {
    if (!person.remote || stage !== "checked") return;
    if (!street.trim() || cityFor(person.destination, code) !== city.trim()) {
      check();
      return;
    }
    trace(
      "server",
      `Rechecked ${code} ${city.trim()} with the carrier before saving.`,
      "ok",
    );
    trace(
      "queue",
      `EQUIP-104 queued for IT. Ship to ${person.name}. Pack ${describeKit(kit).join(", ")}.`,
    );
    setStage("queued");
  }

  function createLabel() {
    if (stage !== "queued" || !person.remote) return;
    trace("worker", `Claim ${CLAIM} acquired by attempt 1.`);
    if (swiss) {
      trace(
        "carrier API",
        "The app sends the customs declaration for the shipment to Switzerland in the background.",
      );
    }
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
      trace(
        "worker",
        "Claim completed. Later attempts return the stored label.",
      );
      setStage("labelled");
    }
  }

  function retry() {
    trace(
      "worker",
      `Retry refused: ${CLAIM} is held by attempt 1 with an unknown outcome.`,
      "error",
    );
    trace(
      "worker",
      "Reconcile first, so a second billable label can't be bought.",
    );
    setRetryRefused(true);
  }

  function reconcile() {
    trace(
      "carrier",
      `Lookup by shipment reference EQUIP-104 found ${LABEL}.`,
      "ok",
    );
    trace(
      "worker",
      "Claim completed with the existing label. Labels bought: 1.",
      "ok",
    );
    setStage("reconciled");
  }

  const choices = (
    <OnboardingChoices
      person={person}
      laptop={laptop}
      locked={submitted}
      onPerson={changePerson}
      onLaptop={(model) => {
        setKit({ ...kit, laptop: model });
        trace("form", `${person.name} chose a ${model}.`);
      }}
    />
  );

  const options = (
    <EquipmentOptions
      remote={person.remote}
      locked={submitted}
      kit={kit}
      onChange={setKit}
    />
  );
  return (
    <div className="demo-split">
      <div className="demo-main">
        <DemoHeading
          title="A laptop for day one"
          detail="Switch between fictional HR records to see how the form changes."
        />
        {choices}
        {!person.remote ? (
          <>
            {options}
            <button
              type="button"
              className="demo-button"
              disabled={submitted}
              onClick={() => {
                trace(
                  "helpdesk",
                  `Office pickup for ${person.name}. Prepare ${describeKit(kit).join(", ")}. No address collected or shipping label requested.`,
                  "ok",
                );
                setStage("queued");
              }}
            >
              Request office pickup
            </button>
            {submitted && (
              <DemoStatus tone="success">{`IT will have a ${laptop} ready for ${person.name} at the office on day one.`}</DemoStatus>
            )}
          </>
        ) : (
          <>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!submitted) check();
              }}
            >
              <div className="demo-field">
                <label htmlFor="equipment-street">Delivery address</label>
                <input
                  id="equipment-street"
                  autoComplete="off"
                  disabled={submitted}
                  value={street}
                  aria-invalid={stage === "missing"}
                  onChange={(event) =>
                    edit(() => setStreet(event.target.value))
                  }
                />
                <small>
                  Use a fictional address in{" "}
                  {destinations[person.destination].name}.
                </small>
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
                The demo checks the postal code and city against sample
                addresses in {destinations[person.destination].name}.
              </small>
              {options}
              <div className="demo-actions">
                <button
                  className="demo-button"
                  type="submit"
                  disabled={submitted}
                >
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
                      const sample = destinations[person.destination];
                      setPostcode(sample.postcode);
                      trace(
                        "form",
                        `Postal code restored to the sample value ${sample.postcode}.`,
                      );
                      setStage("editing");
                    }}
                  >
                    Restore sample postal code
                  </button>
                )}
                {stage === "checked" && (
                  <button
                    className="demo-secondary"
                    type="button"
                    onClick={submit}
                  >
                    Submit request
                  </button>
                )}
              </div>
            </form>
            {stage === "editing" && (
              <DemoStatus>
                {expected && expected !== city.trim()
                  ? "Try checking the sample address. The city and postal code don’t match."
                  : "Check the delivery address before sending the request to IT."}
              </DemoStatus>
            )}
            {stage === "missing" && (
              <DemoStatus tone="warning">
                Enter a street and house number for delivery.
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
                Shipment blocked. The carrier does not recognise this postal
                code. No label was requested.
              </DemoStatus>
            )}
            {stage === "mismatch" && (
              <DemoStatus tone="warning">
                {`Postal code ${code} belongs to ${expected}. Use the suggestion or correct the city before submitting.`}
              </DemoStatus>
            )}
            {stage === "checked" && (
              <DemoStatus tone="success">
                Address confirmed in the form. Submit the request to queue it
                for IT.
              </DemoStatus>
            )}
          </>
        )}
      </div>
      <div className="demo-aside">
        <h4>{person.name}’s equipment</h4>
        <ul className="kit-list" aria-live="polite">
          {describeKit(kit).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="kit-note">
          The people and equipment rules in this demo are fictional.
        </p>
        {!person.remote ? (
          <>
            <h4>Office pickup</h4>
            <p>
              This request goes straight to IT. There’s no need to check a home
              address or buy a shipping label.
            </p>
          </>
        ) : (
          <>
            <h4>Delivery to {destinations[person.destination].name}</h4>
            <ol className="demo-steps">
              <li data-complete={stage === "checked" || submitted}>
                <span>Address checked in the form</span>
              </li>
              <li data-complete={submitted}>
                <span>Rechecked on the server</span>
              </li>
              {swiss && (
                <li data-complete={labelTaken}>
                  <span>
                    Customs declaration{" "}
                    {labelTaken ? "sent" : "included automatically"} via the
                    carrier API
                  </span>
                </li>
              )}
              <li data-complete={recorded}>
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
                The server checked the address again. IT can now create the
                label in one click.
                {swiss &&
                  " The app submits the Swiss customs declaration in the background."}
              </DemoStatus>
            )}
            {stage === "labelled" && (
              <DemoStatus tone="success">
                {`Sample label ${LABEL} recorded. Another purchase for this parcel is blocked.`}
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
              onClick={createLabel}
            >
              Create sample label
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
            {recorded && <PickupBooking destination={`${code} ${expected}`} />}
            <p className="demo-caption">
              This simulation runs in your browser. It sends nothing to the
              carrier.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

// Mounted only after the label is confirmed. Changing the starter or resetting
// the demo discards this sample booking together with the old request.
function PickupBooking({ destination }: { destination: string }) {
  const trace = useTrace();
  const labels = [
    { id: LABEL, address: destination },
    { id: "SAMPLE-LBL-0416", address: "8010 Graz" },
    { id: "SAMPLE-LBL-0415", address: "1010 Wien" },
  ];
  const [selected, setSelected] = useState([LABEL]);
  const [booked, setBooked] = useState(false);

  function book() {
    if (booked || !selected.length) return;
    trace(
      "carrier API",
      `One pickup booked for tomorrow during office hours. Selected labels: ${selected.join(", ")}.`,
      "ok",
    );
    setBooked(true);
  }

  return (
    <section className="demo-pickup" aria-labelledby="sample-pickup-title">
      <h4 id="sample-pickup-title">Courier pickup</h4>
      <fieldset disabled={booked}>
        <legend>
          Choose the parcels the carrier should collect from the office
          tomorrow.
        </legend>
        {labels.map(({ id, address }) => (
          <label key={id} className="demo-check">
            <input
              type="checkbox"
              value={id}
              checked={selected.includes(id)}
              onChange={(event) =>
                setSelected(
                  event.target.checked
                    ? [...selected, id]
                    : selected.filter((item) => item !== id),
                )
              }
            />
            <span>
              {address}
              <small>{id}</small>
            </span>
          </label>
        ))}
      </fieldset>
      {booked ? (
        <DemoStatus tone="success">{`Pickup booked for tomorrow during office hours. The carrier will collect ${selected.length} ${selected.length === 1 ? "parcel" : "parcels"} in this simulation.`}</DemoStatus>
      ) : (
        <>
          <p className="demo-caption">
            Tomorrow during office hours · {selected.length} selected
          </p>
          <button
            type="button"
            className="demo-button"
            disabled={!selected.length}
            onClick={book}
          >
            Book sample pickup
          </button>
        </>
      )}
    </section>
  );
}
