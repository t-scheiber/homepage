"use client";

import { useState } from "react";
import { DemoHeading, DemoStatus, useTrace } from "./Shared";

const slots = ["09:00", "10:00", "11:00"];
const rooms = [
  { name: "Birch", seats: 6, busy: "10:00" },
  { name: "Cedar", seats: 4, busy: "09:00" },
];
const occurrences = [
  { date: "3 Mar", past: true },
  { date: "10 Mar", past: true },
  { date: "17 Mar", past: false },
  { date: "24 Mar", past: false },
  { date: "31 Mar", past: false },
];

export default function SchedulerDemo() {
  const trace = useTrace();
  const [time, setTime] = useState("10:00");
  const [room, setRoom] = useState("Birch");
  const [prepared, setPrepared] = useState(false);
  const [joined, setJoined] = useState(false);
  const [runs, setRuns] = useState(0);
  const selected = rooms.find((candidate) => candidate.name === room)!;
  const available = selected.busy !== time;

  function check(nextTime: string, nextRoom: string) {
    const free = rooms.find((r) => r.name === nextRoom)!.busy !== nextTime;
    trace(
      "calendar",
      `Checked ${nextRoom} at ${nextTime}: ${free ? "free" : "busy"}.`,
      free ? "ok" : "warn",
    );
    if (prepared)
      trace("scheduler", "Selection changed. The prepared event was discarded.", "info");
  }

  function reconcile() {
    const run = runs + 1;
    setRuns(run);
    trace("reconcile", "Compared the Design group with attendees on future occurrences.", "info");
    if (run === 1) {
      trace("calendar", "Added Sam to 17, 24 and 31 Mar.", "ok");
      trace("reconcile", "Skipped 3 and 10 Mar. Past meetings are never changed.", "info");
    } else {
      trace("reconcile", "No differences found. Nothing written.", "ok");
    }
  }

  return (
    <div className="demo-split">
      <div className="demo-main">
        <DemoHeading
          title="Find a room that is actually free"
          detail="Project check-in · Monday, sample day · 30 minutes"
        />
        <fieldset className="demo-options">
          <legend>Start time</legend>
          {slots.map((slot) => (
            <label key={slot} data-selected={time === slot}>
              <input
                type="radio"
                name="meeting-time"
                value={slot}
                checked={time === slot}
                onChange={() => {
                  setTime(slot);
                  setPrepared(false);
                  check(slot, room);
                }}
              />
              {slot}
            </label>
          ))}
        </fieldset>
        <table className="demo-room-table">
          <caption className="sr-only">
            Sample room availability by start time
          </caption>
          <thead>
            <tr>
              <th scope="col">Room</th>
              {slots.map((slot) => (
                <th scope="col" key={slot}>
                  {slot}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rooms.map((candidate) => (
              <tr key={candidate.name}>
                <th scope="row">
                  {candidate.name}
                  <small>{candidate.seats} seats</small>
                </th>
                {slots.map((slot) => (
                  <td key={slot} data-busy={candidate.busy === slot}>
                    {candidate.busy === slot ? "Busy" : "Free"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <fieldset className="demo-options">
          <legend>Choose a room</legend>
          {rooms.map((candidate) => (
            <label key={candidate.name} data-selected={room === candidate.name}>
              <input
                type="radio"
                name="meeting-room"
                value={candidate.name}
                checked={room === candidate.name}
                onChange={() => {
                  setRoom(candidate.name);
                  setPrepared(false);
                  check(time, candidate.name);
                }}
              />
              {candidate.name}
            </label>
          ))}
        </fieldset>
        <dl className="demo-facts">
          <div>
            <dt>Time</dt>
            <dd>{time} · 30 minutes</dd>
          </div>
          <div>
            <dt>Room</dt>
            <dd>{room}</dd>
          </div>
          <div>
            <dt>Attendees</dt>
            <dd>Alex, Jamie, Morgan</dd>
          </div>
        </dl>
        <DemoStatus tone={available ? "success" : "warning"}>
          {prepared
            ? `Sample event prepared for ${time} in ${room}. No calendar invitation was sent.`
            : available
              ? `${room} is free for this example. You can prepare the sample event.`
              : `${room} is occupied at ${time}. Choose another room or start time.`}
        </DemoStatus>
        <button
          className="demo-button"
          disabled={!available || prepared}
          onClick={() => {
            setPrepared(true);
            trace("calendar", `Rechecked ${room} at ${time} just before booking: free.`, "ok");
            trace("scheduler", "Video meeting and room booking prepared together. No invitation sent.", "ok");
          }}
        >
          Prepare sample event
        </button>
      </div>
      <div className="demo-aside">
        <h4>Recurring series · Design weekly</h4>
        <p>
          People who join a department later should still get its future
          meetings.
        </p>
        <ol className="demo-run-list" aria-label="Occurrences for Sam">
          {occurrences.map((item) => {
            const added = !item.past && runs > 0;
            return (
              <li key={item.date} data-state={item.past ? "held" : added ? "done" : "pending"}>
                <span className="demo-run-indicator" aria-hidden="true" />
                <div>
                  <strong>{item.date}</strong>
                  <span>
                    {item.past
                      ? "Past · left unchanged"
                      : added
                        ? "Sam invited"
                        : "Sam not invited"}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
        {!joined ? (
          <button
            className="demo-secondary"
            onClick={() => {
              setJoined(true);
              trace("directory", "Sam was added to the Design group.", "info");
              trace("scheduler", "Existing invitations do not change on their own.", "warn");
            }}
          >
            Add Sam to Design
          </button>
        ) : (
          <button className="demo-button" onClick={reconcile}>
            Run reconciliation
          </button>
        )}
        <DemoStatus tone={runs > 0 ? "success" : joined ? "warning" : "neutral"}>
          {runs > 1
            ? "Second run found nothing to change. Sam is already on every future occurrence."
            : runs === 1
              ? "Sam was added to the three future occurrences. Past meetings were not changed."
              : joined
                ? "Sam is in Design but not yet on its future meetings."
                : "Sam has not joined Design yet."}
        </DemoStatus>
        <p className="demo-caption">
          Availability and attendees are fictional. No calendar is changed.
        </p>
      </div>
    </div>
  );
}
