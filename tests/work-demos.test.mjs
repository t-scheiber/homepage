import assert from "node:assert/strict";
import test from "node:test";
import { applicationModule, render, act } from "./component-harness.mjs";
const { default: Showcase } = await applicationModule(
  "components/WorkShowcase.tsx",
);
const titles = {
  equipment: "Equipment handover",
  platform: "AI code reviewer",
  support: "AI support drafts",
  devices: "Laptop provisioning",
  lifecycle: "Employee lifecycle",
  access: "Guest access",
  connections: "OAuth broker",
  scheduler: "Meeting scheduling",
  training: "Git course",
};
const button = (view, text) =>
  [...view.container.querySelectorAll("button")].find(
    (node) => node.textContent.trim() === text,
  );
const click = (view, text) => {
  const node = button(view, text);
  assert.ok(node, text);
  assert.equal(node.disabled, false, text + " must be enabled");
  return view.click(node);
};
const select = async (view, selector, value) =>
  act(async () => {
    const field = view.container.querySelector(selector);
    field.value = value;
    field.dispatchEvent(new view.window.Event("change", { bubbles: true }));
  });
const picker = (view, id) =>
  [...view.container.querySelectorAll(".work-selector-list button")].find(
    (node) => node.querySelector("span").textContent === titles[id],
  );
const pick = async (view, id) => {
  const node = picker(view, id);
  assert.ok(node, id);
  await view.click(node);
};
const demo = async (t, name) => {
  const view = await render(t, Showcase);
  await pick(view, name);
  return view;
};
const status = (view) =>
  [...view.container.querySelectorAll(".demo-status")]
    .map((node) => node.textContent)
    .join(" ");
const trace = (view) =>
  [...view.container.querySelectorAll(".work-trace li")]
    .map((node) => node.textContent)
    .join("\n");
const wait = () => act(async () => new Promise((resolve) => setTimeout(resolve, 5)));
const type = (view, selector, value) =>
  act(async () => {
    const field = view.container.querySelector(selector);
    Object.getOwnPropertyDescriptor(
      view.window.HTMLInputElement.prototype,
      "value",
    ).set.call(field, value);
    field.dispatchEvent(new view.window.Event("input", { bubbles: true }));
  });

test("every case study shows its problem, flow, options and a chosen option", async (t) => {
  const view = await render(t, Showcase);
  for (const id of Object.keys(titles)) {
    await pick(view, id);
    const text = view.container.textContent;
    assert.match(text, /The problem/, id);
    assert.equal(view.container.querySelectorAll(".work-flow li").length, 5, id);
    assert.equal(
      view.container.querySelectorAll('.work-options li[data-chosen="true"]').length,
      1,
      id,
    );
    assert.ok(view.container.querySelectorAll(".work-results li").length >= 3, id);
    assert.match(view.container.querySelector(".work-trace").textContent, /Waiting for your first action/, id);
  }
});

test("equipment suggests a fix, blocks malformed codes and refuses a retry while the label outcome is unknown", async (t) => {
  const view = await demo(t, "equipment");
  assert.equal(button(view, "Buy sample label").disabled, true);
  await click(view, "Check address");
  assert.match(status(view), /belongs to Wien/);
  assert.equal(view.container.querySelector("#equipment-city").getAttribute("aria-invalid"), "true");
  await type(view, "#equipment-postcode", "10");
  await click(view, "Check address");
  assert.match(status(view), /Shipment blocked/);
  assert.equal(view.container.querySelector("#equipment-postcode").getAttribute("aria-invalid"), "true");
  await click(view, "Restore sample postal code");
  await click(view, "Check address");
  await click(view, "Use suggestion");
  assert.equal(view.container.querySelector("#equipment-city").value, "Wien");
  await click(view, "Submit request");
  assert.match(status(view), /checked the address again/);
  await view.click(view.container.querySelector('input[type="checkbox"]'));
  await click(view, "Buy sample label");
  assert.match(status(view), /outcome unknown/);
  assert.equal(button(view, "Buy sample label").disabled, true);
  await click(view, "Retry label purchase");
  assert.match(status(view), /Retry refused/);
  await click(view, "Reconcile with carrier");
  assert.match(status(view), /no second label/);
  assert.ok(view.container.querySelectorAll(".work-trace li").length >= 6, "each step writes to the trace");
  await click(view, "Reset demo");
  assert.equal(view.container.querySelector("#equipment-postcode").value, "1020");
  assert.equal(view.container.querySelectorAll(".work-trace li").length, 0, "reset clears the trace");
});

test("the AI reviewer drops unsupported findings, ignores replays and leaves the merge to a person", async (t) => {
  const view = await demo(t, "platform");
  const boxes = () => view.container.querySelectorAll('input[type="checkbox"]');
  assert.equal(button(view, "Merge sample pull request").disabled, true);
  await view.click(boxes()[0]);
  await view.click(boxes()[1]);
  await click(view, "Open pull request");
  assert.match(status(view), /missing tenant check/);
  assert.match(view.container.querySelector(".demo-evidence").textContent, /not followed/);
  assert.equal(button(view, "Merge sample pull request").disabled, true);
  await click(view, "Replay the webhook");
  assert.match(status(view), /Replay ignored/);
  assert.match(view.container.querySelector(".demo-evidence").textContent, /Comments on this pull request: 1/);
  await view.click(boxes()[2]);
  await click(view, "Merge sample pull request");
  assert.match(status(view), /No repository was changed/);
  await click(view, "Reset demo");
  await view.click(view.container.querySelector('input[value="clean"]'));
  await click(view, "Open pull request");
  assert.match(status(view), /found nothing/);
  assert.match(view.container.querySelector(".demo-run-list").textContent, /0 kept · 1 dropped/);
});

test("support drafts require review, list skipped extraction and exclude reopened sources", async (t) => {
  const view = await demo(t, "support");
  assert.equal(view.container.querySelectorAll(".demo-run-list li").length, 3);
  await click(view, "Generate sample draft");
  assert.match(view.container.querySelector("textarea").value, /similar resolved case/);
  assert.equal(button(view, "Accept reviewed draft").disabled, true);
  await view.click(view.container.querySelector('input[type="checkbox"]'));
  await click(view, "Accept reviewed draft");
  assert.match(status(view), /Nothing has been sent/);
  await view.click(view.container.querySelector('input[type="checkbox"]'));
  assert.doesNotMatch(status(view), /accepted/, "withdrawing review withdraws acceptance");
  assert.equal(button(view, "Accept reviewed draft").disabled, true);
  await select(view, "#support-source", "reopened");
  assert.equal(view.container.querySelector("textarea"), null);
  await click(view, "Generate sample draft");
  assert.doesNotMatch(view.container.querySelector("textarea").value, /similar resolved case/);
  assert.match(view.container.querySelector("textarea").value, /could you tell us/);
  assert.equal(button(view, "Accept reviewed draft").disabled, true);
});

test("devices refuse personal setup, retry only the failed app and finish setup", async (t) => {
  const view = await demo(t, "devices");
  await click(view, "Power on sample laptop");
  await view.click(view.container.querySelector('input[name="devices-signin"][value="personal"]'));
  await click(view, "Continue setup");
  assert.match(status(view), /Setup stopped/);
  await view.click(view.container.querySelector('input[name="devices-signin"][value="work"]'));
  await click(view, "Continue setup");
  assert.match(status(view), /Signed in with a work account/);
  await view.click(view.container.querySelector('input[type="checkbox"]'));
  await click(view, "Install required apps");
  assert.equal(view.container.querySelectorAll('.demo-run-list li[data-state="failed"]').length, 1);
  assert.ok(view.container.querySelector(".demo-log"));
  assert.match(status(view), /One app failed and the others installed/);
  assert.equal(button(view, "Run setup scripts"), undefined);
  await click(view, "Retry failed app");
  assert.equal(view.container.querySelectorAll('.demo-run-list li[data-state="done"]').length, 4);
  await click(view, "Run setup scripts");
  assert.match(status(view), /no device was enrolled/);
});

test("lifecycle reports partial failure, skips completed steps on retry and only invites people with equipment", async (t) => {
  const view = await demo(t, "lifecycle");
  await click(view, "Run sample workflow");
  assert.match(status(view), /Partially completed/);
  await click(view, "Retry with service available");
  assert.match(status(view), /All sample steps confirmed\. Retrying/);
  assert.match(view.container.querySelector(".demo-run-list").textContent, /Skipped on retry/);
  await select(view, "#lifecycle-event", "leaving");
  await click(view, "Run sample workflow");
  assert.match(status(view), /confirmed on the first run/);
  assert.doesNotMatch(status(view), /Retrying/, "no retry claim without a retry");
  assert.match(view.container.querySelector(".demo-run-list").textContent, /alex\.private@example\.com/);
  await view.click(view.container.querySelectorAll('input[type="checkbox"]')[1]);
  await click(view, "Run sample workflow");
  assert.match(view.container.querySelector(".demo-run-list").textContent, /No invitation sent/);
  await select(view, "#lifecycle-event", "future");
  await click(view, "Run sample workflow");
  assert.match(status(view), /Preparation preserved/);
  assert.equal(view.container.querySelectorAll(".demo-run-list li").length, 3);
});

test("guest access keeps states separate and the fixed flow sends a working link", async (t) => {
  const view = await demo(t, "access");
  await click(view, "Submit sample request");
  assert.match(status(view), /has not granted any access/);
  await click(view, "Simulate rejection");
  assert.match(status(view), /remains ungranted/);
  assert.equal(button(view, "Submit sample request").disabled, true);
  await click(view, "Reset demo");
  await click(view, "Submit sample request");
  await click(view, "Simulate approval");
  assert.match(status(view), /No real permissions changed/);
  assert.match(view.container.querySelector(".demo-email").textContent, /redemption, then folder/);
  await click(view, "Follow the guest's link");
  assert.match(status(view), /directly/);
  await click(view, "Reset demo");
  await view.click(view.container.querySelector('input[name="access-flow"][value="before"]'));
  await click(view, "Submit sample request");
  await click(view, "Simulate approval");
  assert.match(view.container.querySelector(".demo-email").textContent, /request form/);
  await click(view, "Follow the guest's link");
  assert.match(status(view), /duplicate request/);
});

test("connections store only ciphertext, refuse requests after revoke and migrate in stages", async (t) => {
  const view = await demo(t, "connections");
  assert.equal(button(view, "Run sample sync").disabled, true);
  await click(view, "Connect sample workspace");
  assert.match(view.container.querySelector(".demo-facts").textContent, /Ciphertext/);
  await click(view, "Run sample sync");
  assert.equal(view.container.querySelectorAll(".demo-document-list li").length, 3);
  await click(view, "Revoke sample connection");
  assert.equal(view.container.querySelector(".demo-document-list"), null);
  assert.equal(button(view, "Run sample sync").disabled, true);
  assert.match(status(view), /revoked/);
  await click(view, "Let the script ask anyway");
  assert.match(status(view), /refused the script's token request/);
  await click(view, "Deploy dual read");
  await click(view, "Re-encrypt the legacy row");
  await click(view, "Verify and remove plaintext");
  assert.equal(view.container.querySelectorAll('.demo-steps li[data-complete="true"]').length, 3);
});

test("scheduling blocks conflicts and reconciliation only touches future occurrences, once", async (t) => {
  const view = await demo(t, "scheduler");
  assert.equal(button(view, "Prepare sample event").disabled, true);
  assert.equal(view.container.querySelectorAll('table th[scope="col"]').length, 4);
  assert.equal(view.container.querySelectorAll('table th[scope="row"]').length, 2);
  assert.match(view.container.querySelector("table caption").textContent, /availability/);
  await view.click(view.container.querySelector('input[value="Cedar"]'));
  await click(view, "Prepare sample event");
  assert.match(status(view), /10:00 in Cedar/);
  await view.click(view.container.querySelector('input[value="09:00"]'));
  assert.match(status(view), /occupied/);
  assert.equal(button(view, "Prepare sample event").disabled, true);
  await click(view, "Add Sam to Design");
  assert.match(status(view), /not yet on its future meetings/);
  await click(view, "Run reconciliation");
  assert.match(status(view), /three future occurrences\. Past meetings were not changed/);
  const rows = [...view.container.querySelectorAll('[aria-label="Occurrences for Sam"] li')];
  assert.deepEqual(rows.map((row) => row.dataset.state), ["held", "held", "done", "done", "done"]);
  await click(view, "Run reconciliation");
  assert.match(status(view), /found nothing to change/);
});

test("training explains each wrong answer, including reset --hard, and gates advancement", async (t) => {
  const view = await demo(t, "training");
  const answer = async (text) =>
    view.click(
      [...view.container.querySelectorAll(".demo-answer-options label")]
        .find((node) => node.textContent.trim() === text)
        .querySelector("input"),
    );
  await answer("git clone");
  await click(view, "Check answer");
  assert.match(status(view), /does not solve/);
  assert.equal(button(view, "Next step"), undefined);
  await answer("git status");
  await click(view, "Check answer");
  await click(view, "Next step");
  await answer("git reset --hard");
  await click(view, "Check answer");
  assert.match(status(view), /does not solve this step\. It discards every uncommitted change/);
  await answer("git restore wrong-file.md");
  await click(view, "Check answer");
  await click(view, "Next step");
  await answer("git switch -c feature/course-update");
  await click(view, "Check answer");
  await click(view, "Next step");
  await answer("A description of the change and what you checked");
  await click(view, "Check answer");
  await click(view, "Finish exercise");
  assert.match(status(view), /does not record a course completion/);
  await click(view, "Try the exercise again");
  assert.equal(button(view, "Check answer").disabled, true);
});

test("project selection updates the URL, responds to hash navigation and resets local demo state", async (t) => {
  const view = await demo(t, "support");
  assert.equal(view.window.location.hash, "#support");
  await click(view, "Generate sample draft");
  const originalDraft = view.container.querySelector("textarea").value;
  assert.ok(trace(view).length > 0);
  await act(async () => {
    view.window.history.replaceState(null, "", "#more-work");
    view.window.dispatchEvent(new view.window.Event("hashchange"));
  });
  assert.equal(
    view.container.querySelector("textarea").value,
    originalDraft,
    "section navigation preserves the draft",
  );
  assert.equal(picker(view, "support").getAttribute("aria-pressed"), "true");
  await act(async () => {
    view.window.history.replaceState(null, "", "#equipment");
    view.window.dispatchEvent(new view.window.Event("hashchange"));
  });
  assert.ok(view.container.querySelector("#equipment-postcode"));
  assert.equal(trace(view), "", "switching demos clears the trace");
  await pick(view, "support");
  assert.equal(view.container.querySelector("textarea"), null);
  assert.equal(
    view.container.querySelectorAll('.work-selector-list button[aria-pressed="true"]').length,
    1,
  );
});

test("previous and next buttons step through the case studies and wrap around", async (t) => {
  const view = await demo(t, "equipment");
  await click(view, "NextAI code reviewer");
  assert.equal(view.window.location.hash, "#platform");
  await wait();
  assert.equal(view.document.activeElement, view.container.querySelector("#selected-project-title"));
  await click(view, "PreviousEquipment handover");
  await click(view, "PreviousGit course");
  assert.equal(view.window.location.hash, "#training");
  assert.match(view.container.querySelector(".work-selected-context").textContent, /09 \/ 09/);
});

test("a demo action that disables itself hands focus to the next action and announces the change", async (t) => {
  const view = await demo(t, "access");
  button(view, "Submit sample request").focus();
  await click(view, "Submit sample request");
  await wait();
  assert.equal(view.document.activeElement, button(view, "Simulate approval"));
  const live = view.container.querySelector('.work-demo-frame [role="status"]');
  assert.match(live.textContent, /Pending approval/);
  await click(view, "Simulate approval");
  await wait();
  assert.equal(view.document.activeElement, button(view, "Follow the guest's link"));
  assert.match(live.textContent, /No real permissions changed/);
  await click(view, "Follow the guest's link");
  await wait();
  assert.equal(view.document.activeElement, view.container.querySelector(".demo-status"));
});

test("selecting a case study focuses its heading and announces only the new scenario", async (t) => {
  const view = await render(t, Showcase);
  await pick(view, "connections");
  const live = () => view.container.querySelector('.work-demo-frame [role="status"]').textContent;
  assert.match(live(), /OAuth broker\. Connect the workspace/);
  await pick(view, "training");
  await wait();
  assert.equal(view.document.activeElement, view.container.querySelector("#selected-project-title"));
  assert.match(live(), /Git course\. Work through a short original Git exercise/);
  assert.doesNotMatch(live(), /Connect the workspace/);
  // Back/Forward notify the same store through popstate, without select().
  for (const id of ["connections", "training"]) {
    await act(async () => {
      view.window.history.replaceState(null, "", `#${id}`);
      view.window.dispatchEvent(new view.window.PopStateEvent("popstate"));
    });
  }
  assert.match(live(), /Git course\. Work through a short original Git exercise/);
  assert.doesNotMatch(live(), /Connect the workspace/);
});
