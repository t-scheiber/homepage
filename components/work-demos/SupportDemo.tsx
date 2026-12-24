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
    trace(
      "guide",
      active
        ? "Meeting audio guide available."
        : "Guide under review. Leave out the suggested fix.",
      active ? "ok" : "warn",
    );
    trace(
      "draft",
      active
        ? "Prepared the guide's advice."
        : "Prepared a follow-up question.",
    );
    setGenerated(true);
    setReviewed(false);
    setAccepted(false);
    setDraft(
      active
        ? "Hi Alex, open the meeting audio settings and select your headset as the output. Can you hear the test sound now?"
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
                      trace(
                        "editor",
                        "Review withdrawn. The draft left the reply editor.",
                        "warn",
                      );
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
                trace(
                  "editor",
                  "Reviewed draft placed in the reply editor.",
                  "ok",
                );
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
          <label htmlFor="support-source">Audio guide status</label>
          <select
            id="support-source"
            value={source}
            onChange={(event) => {
              const next = event.target.value;
              trace(
                "sources",
                next === "active"
                  ? "Guide published. Its advice is available again."
                  : "Guide under review. Its advice is on hold.",
                next === "active" ? "ok" : "warn",
              );
              if (generated)
                trace("editor", "The earlier draft was discarded.");
              setSource(next);
              setGenerated(false);
              setDraft("");
              setReviewed(false);
              setAccepted(false);
            }}
          >
            <option value="active">Published</option>
            <option value="review">Under review</option>
          </select>
        </div>
        <div className="demo-evidence">
          <strong>Meeting audio guide</strong>
          <p>
            Choose the headset as your meeting output, then play the test sound.
          </p>
          <span>Sample help article</span>
        </div>
        <DemoStatus tone={active ? "success" : "warning"}>
          {active
            ? "This source can inform a draft. It does not prove the same fix applies to the current request."
            : "This source is excluded. Generate another draft to see it ask for more information instead."}
        </DemoStatus>
      </div>
    </div>
  );
}
