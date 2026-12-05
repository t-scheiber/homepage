"use client";

import { useState } from "react";
import { DemoHeading, DemoStatus, useTrace } from "./Shared";

export default function SupportDemo() {
  const trace = useTrace();
  const [source, setSource] = useState("active");
  const [draft, setDraft] = useState("");
  const [reviewed, setReviewed] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [generated, setGenerated] = useState(false);
  const active = source === "active";

  function generate() {
    trace("knowledge", "2 maintained articles matched: headset setup, meeting audio.");
    trace(
      "sources",
      active
        ? "IT-108 eligible: resolved and unchanged since its fix was extracted."
        : "IT-108 excluded: the ticket reopened after its fix was extracted.",
      active ? "ok" : "warn",
    );
    trace(
      "model",
      active
        ? "Draft generated from the articles and 1 prior case. Not sent."
        : "Draft generated from the articles only. It asks for more details. Not sent.",
    );
    setGenerated(true);
    setReviewed(false);
    setAccepted(false);
    setDraft(
      active
        ? "Hi Alex, please check which audio output is selected in your meeting settings. In a similar resolved case, selecting the headset instead of the display restored the audio. If that does not help, tell us which output is selected and we can investigate further."
        : "Hi Alex, could you tell us which audio output is selected in your meeting settings and whether sound works in another application? That will help us narrow down the issue.",
    );
  }

  return (
    <div className="demo-split">
      <div className="demo-main">
        <DemoHeading
          title="Review a support reply"
          detail="Fictional ticket IT-204 · Audio in a meeting"
        />
        <blockquote className="demo-message">
          &quot;My headset is connected, but I cannot hear anyone in the
          meeting.&quot;
          <footer>Alex Morgan · Example request</footer>
        </blockquote>
        <button className="demo-button" onClick={generate}>
          Generate sample draft
        </button>
        <p className="demo-caption">
          A deterministic example. No AI service is called.
        </p>
        {generated && (
          <div className="demo-field">
            <label htmlFor="support-draft">Editable reply draft</label>
            <textarea
              id="support-draft"
              value={draft}
              rows={6}
              onChange={(event) => {
                setDraft(event.target.value);
                setReviewed(false);
                setAccepted(false);
              }}
            />
            <label className="demo-check">
              <input
                type="checkbox"
                checked={reviewed}
                onChange={(event) => {
                  setReviewed(event.target.checked);
                  // Withdrawing the review also withdraws the acceptance.
                  if (!event.target.checked) {
                    if (accepted)
                      trace("editor", "Review withdrawn. The draft left the reply editor.", "warn");
                    setAccepted(false);
                  }
                }}
              />
              I have reviewed this sample reply
            </label>
            <button
              className="demo-button"
              disabled={!reviewed || !draft.trim() || accepted}
              onClick={() => {
                trace("editor", "Reviewed draft placed in the reply editor.", "ok");
                trace("editor", "Nothing sent. Staff send replies themselves.");
                setAccepted(true);
              }}
            >
              Accept reviewed draft
            </button>
          </div>
        )}
        {accepted && (
          <DemoStatus tone="success">
            Demo draft accepted for the reply editor. Nothing has been sent.
          </DemoStatus>
        )}
      </div>
      <div className="demo-aside">
        <h4>Source matters</h4>
        <div className="demo-field">
          <label htmlFor="support-source">State of the prior case</label>
          <select
            id="support-source"
            value={source}
            onChange={(event) => {
              const next = event.target.value;
              trace(
                "sources",
                next === "active"
                  ? "IT-108 resolved again. Its fix is eligible for new drafts."
                  : "IT-108 reopened. Its fix was removed from the eligible set.",
                next === "active" ? "ok" : "warn",
              );
              if (generated) trace("editor", "The earlier draft was discarded.");
              setSource(next);
              setGenerated(false);
              setDraft("");
              setReviewed(false);
              setAccepted(false);
            }}
          >
            <option value="active">Resolved · Source unchanged</option>
            <option value="reopened">Reopened · Fix no longer eligible</option>
          </select>
        </div>
        <div className="demo-evidence">
          <strong>Prior case IT-108</strong>
          <p>
            &quot;Selected the headset as the meeting output. Audio worked
            again.&quot;
          </p>
          <span>Fictional staff resolution</span>
        </div>
        <DemoStatus tone={active ? "success" : "warning"}>
          {active
            ? "This source can inform a draft. It does not prove the same fix applies to the current request."
            : "This source is excluded. Generate another draft to see it ask for more information instead."}
        </DemoStatus>
        <h4>Extraction log</h4>
        <ol className="demo-run-list" aria-label="Learned fixes from resolved tickets">
          <li data-state={active ? "done" : "failed"}>
            <span className="demo-run-indicator" aria-hidden="true" />
            <div>
              <strong>IT-108</strong>
              <span>
                {active
                  ? "Fix extracted · eligible"
                  : "Fix extracted · excluded, ticket reopened"}
              </span>
            </div>
          </li>
          <li data-state="held">
            <span className="demo-run-indicator" aria-hidden="true" />
            <div>
              <strong>IT-131</strong>
              <span>Skipped · no staff resolution text</span>
            </div>
          </li>
          <li data-state="failed">
            <span className="demo-run-indicator" aria-hidden="true" />
            <div>
              <strong>IT-142</strong>
              <span>Failed · output did not match the schema, retried next run</span>
            </div>
          </li>
        </ol>
        <p className="demo-caption">
          Skipped and failed extractions stay visible to staff instead of
          disappearing.
        </p>
      </div>
    </div>
  );
}
