"use client";

import { useId } from "react";
import {
  joiners,
  laptopDecision,
  accessories,
  type Equipment,
  type Joiner,
  type Laptop,
  type Layout,
} from "@/lib/onboarding";

export default function OnboardingChoices({
  person,
  laptop,
  onPerson,
  onLaptop,
  locked = false,
}: {
  person: Joiner;
  laptop: Laptop;
  onPerson: (person: Joiner) => void;
  onLaptop: (laptop: Laptop) => void;
  locked?: boolean;
}) {
  const { eligible, reason, delivery } = laptopDecision(person);
  const id = useId();
  return (
    <div className="joiner">
      <fieldset>
        <legend>Choose a new joiner</legend>
        <div className="joiner-people">
          {joiners.map((candidate) => (
            <label key={candidate.name}>
              <input
                type="radio"
                className="sr-only"
                name={id + "-person"}
                value={candidate.name}
                checked={candidate === person}
                onChange={() => onPerson(candidate)}
              />
              {candidate.name}
            </label>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite" aria-atomic="true">
        <div className="joiner-facts">
          <span>Sample HR</span>
          <strong>
            {person.department} · {person.role}
          </strong>
          <span>
            {person.remote ? "Remote onboarding" : "In-person onboarding"}
          </span>
        </div>
        <p>{reason}</p>
      </div>
      {eligible && (
        <fieldset disabled={locked}>
          <legend className="sr-only">Laptop for {person.name}</legend>
          <div className="joiner-laptops">
            {(["Lenovo", "MacBook"] as const).map((model) => (
              <label key={model}>
                <input
                  type="radio"
                  name={id + "-model"}
                  checked={model === laptop}
                  value={model}
                  onChange={() => onLaptop(model)}
                />
                {model}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <p className="joiner-delivery">{delivery}</p>
    </div>
  );
}

function LayoutPicker({
  title,
  value,
  onChange,
}: {
  title: string;
  value: Layout;
  onChange: (layout: Layout) => void;
}) {
  return (
    <label className="kit-layout">
      {title}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Layout)}
      >
        <option>German</option>
        <option>English</option>
      </select>
    </label>
  );
}

export function EquipmentOptions({
  kit,
  onChange,
  remote,
  locked = false,
}: {
  kit: Equipment;
  onChange: (kit: Equipment) => void;
  remote: boolean;
  locked?: boolean;
}) {
  return (
    <fieldset className="equipment-options" disabled={locked}>
      <legend>{kit.laptop} and charger included</legend>
      <LayoutPicker
        title="Laptop keyboard layout"
        value={kit.layout}
        onChange={(layout) => onChange({ ...kit, layout })}
      />
      {remote && (
        <>
          <fieldset className="kit-extras">
            <legend>Optional accessories</legend>
            {accessories.map((item) => (
              <label key={item}>
                <input
                  type="checkbox"
                  checked={kit.extras.includes(item)}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    onChange({
                      ...kit,
                      extras: checked
                        ? [...kit.extras, item]
                        : kit.extras.filter((extra) => extra !== item),
                      externalLayout:
                        item === "External keyboard" && !checked
                          ? "German"
                          : kit.externalLayout,
                    });
                  }}
                />
                {item}
              </label>
            ))}
          </fieldset>
          {kit.extras.includes("External keyboard") && (
            <LayoutPicker
              title="External keyboard layout"
              value={kit.externalLayout}
              onChange={(externalLayout) =>
                onChange({ ...kit, externalLayout })
              }
            />
          )}
        </>
      )}
    </fieldset>
  );
}
