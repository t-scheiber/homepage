import assert from "node:assert/strict";
import test from "node:test";
import { applicationModule, render, act } from "./component-harness.mjs";
const { createElement } = await import("react");
const { default: CaseStudy } = await applicationModule(
  "components/CaseStudy.tsx",
);
const { workProjects, workHref, furtherProjects } = await applicationModule(
  "lib/work-projects.ts",
);
const components = {
  equipment: "EquipmentDemo",
  platform: "PlatformDemo",
  support: "SupportDemo",
  devices: "DevicesDemo",
  lifecycle: "LifecycleDemo",
  access: "AccessDemo",
  connections: "ConnectionsDemo",
  scheduler: "SchedulerDemo",
  training: "TrainingDemo",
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
const demo = async (t, id) => {
  const { default: Demo } = await applicationModule(
    `components/work-demos/${components[id]}.tsx`,
  );
  return render(t, CaseStudy, {
    project: workProjects.find((project) => project.id === id),
    children: createElement(Demo),
  });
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

for (const [index, project] of workProjects.entries()) {
  test(`${project.shortTitle} shows its problem, flow, options, trace and neighbours`, async (t) => {
    const view = await demo(t, project.id);
    const all = (selector) => [...view.container.querySelectorAll(selector)];
    assert.equal(all("h1").length, 1);
    assert.equal(all("h1")[0].textContent, project.title);
    assert.match(view.container.textContent, /The problem/);
    assert.equal(all(".work-flow li").length, 5);
    assert.equal(all('.work-options li[data-chosen="true"]').length, 1);
    assert.ok(all(".work-results li").length >= 3);
    assert.match(all(".work-trace")[0].textContent, /Waiting for your first action/);
    // Previous and Next wrap around the list.
    const total = workProjects.length;
    assert.deepEqual(
      all(".work-pager a").map((link) => link.getAttribute("href")),
      [workProjects[(index - 1 + total) % total], workProjects[(index + 1) % total]].map(workHref),
    );
    // Headings never skip a level.
    const levels = all("h1, h2, h3, h4").map((node) => Number(node.tagName[1]));
    levels.reduce((before, level) => {
      assert.ok(level <= before + 1, `h${before} is followed by h${level}`);
      return level;
    });
    // Code that can scroll sideways has to be reachable by keyboard.
    for (const code of all("pre")) {
      assert.equal(code.tabIndex, 0);
      assert.ok(code.getAttribute("aria-label"));
    }
  });
}

test("every case study has its own readable address", () => {
  const slugs = workProjects.map((project) => project.slug);
  assert.equal(new Set(slugs).size, workProjects.length);
  for (const slug of slugs) assert.match(slug, /^[a-z]+(?:-[a-z]+)*$/);
});

test("equipment suggests a fix, blocks malformed codes and refuses a retry while the label outcome is unknown", async (t) => {
  const view = await demo(t, "equipment");
  assert.equal(button(view, "Create sample label").disabled, true);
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
  await view.click(view.container.querySelector('.demo-aside input[type="checkbox"]'));
  await click(view, "Create sample label");
  assert.match(status(view), /outcome unknown/);
  assert.equal(button(view, "Create sample label").disabled, true);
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

test("drafts require review and avoid advice from an unpublished guide", async (t) => {
  const view = await demo(t, "support");
  await click(view, "Generate sample draft");
  assert.match(view.container.querySelector("textarea").value, /test sound/);
  assert.equal(button(view, "Accept reviewed draft").disabled, true);
  await view.click(view.container.querySelector('input[type="checkbox"]'));
  await click(view, "Accept reviewed draft");
  assert.match(status(view), /Nothing has been sent/);
  await view.click(view.container.querySelector('input[type="checkbox"]'));
  assert.doesNotMatch(status(view), /accepted/, "withdrawing review withdraws acceptance");
  assert.equal(button(view, "Accept reviewed draft").disabled, true);
  await select(view, "#support-source", "review");
  assert.equal(view.container.querySelector("textarea"), null);
  await click(view, "Generate sample draft");
  assert.doesNotMatch(view.container.querySelector("textarea").value, /test sound/);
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

test("lifecycle reports partial failure, skips completed steps on retry and only collects assigned equipment", async (t) => {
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
  assert.match(view.container.querySelector(".demo-run-list").textContent, /Equipment collection added/);
  await view.click(view.container.querySelectorAll('input[type="checkbox"]')[1]);
  await click(view, "Run sample workflow");
  assert.match(view.container.querySelector(".demo-run-list").textContent, /No collection needed/);
  await select(view, "#lifecycle-event", "future");
  await click(view, "Run sample workflow");
  assert.match(status(view), /Preparation preserved/);
  assert.equal(view.container.querySelectorAll(".demo-run-list li").length, 3);
});

test("guest access keeps states separate and the preview follows the selected permission", async (t) => {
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
  assert.match(view.container.querySelector(".demo-email").textContent, /Folder link.*Design handoff/);
  await click(view, "Follow the guest's link");
  assert.match(status(view), /directly/);
  await click(view, "Reset demo");
  await view.click(view.container.querySelector('input[value="existing"]'));
  await click(view, "Submit sample request");
  await click(view, "Simulate approval");
  assert.match(view.container.querySelector(".demo-email").textContent, /Access ready/);
});

test("connections allow read-only access and refuse requests after revocation", async (t) => {
  const view = await demo(t, "connections");
  assert.equal(button(view, "Run sample sync").disabled, true);
  await click(view, "Connect sample workspace");
  assert.match(view.container.querySelector(".demo-facts").textContent, /Read selected pages/);
  await click(view, "Run sample sync");
  assert.equal(view.container.querySelectorAll(".demo-document-list li").length, 3);
  await click(view, "Revoke sample connection");
  assert.equal(view.container.querySelector(".demo-document-list"), null);
  assert.equal(button(view, "Run sample sync").disabled, true);
  assert.match(status(view), /revoked/);
  await click(view, "Let the script ask anyway");
  assert.match(status(view), /refused the script's token request/);
  await click(view, "Connect sample workspace");
  assert.equal(button(view, "Run sample sync").disabled, false);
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

test("reset clears the demo, its trace and announces it", async (t) => {
  const view = await demo(t, "support");
  const live = () => view.container.querySelector('.work-demo-frame [role="status"]').textContent;
  assert.match(live(), /^AI support drafts\. /);
  await click(view, "Generate sample draft");
  assert.ok(view.container.querySelector("textarea").value);
  assert.ok(trace(view).length > 0);
  await click(view, "Reset demo");
  assert.equal(view.container.querySelector("textarea"), null);
  assert.equal(trace(view), "");
  assert.match(live(), /Demo reset\./);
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

test("onboarding uses sample HR allowances and separates remote kits from office pickup", async (t) => {
  const view = await demo(t, "equipment");
  const find = selector => view.container.querySelector(selector);
  const pick = value => view.click(find(`input[value="${value}"]`));
  assert.equal(view.container.querySelectorAll('.joiner-people input').length, 4);
  assert.match(find('.joiner').textContent, /Engineering.*Remote onboarding/);
  await pick("MacBook");
  await type(view, "#equipment-street", "Sample Avenue 2");
  await select(view, ".kit-layout select", "English");
  const extras = [...view.container.querySelectorAll(".kit-extras input")];
  assert.equal(extras.length,4);
  for (const extra of extras) await view.click(extra);
  assert.match(find(".kit-list").textContent, /MacBook \(English keyboard\).*Charger.*Mouse.*External keyboard \(German\).*USB hub.*Monitor/);
  await select(view, ".kit-extras + label select", "English");
  assert.match(find(".kit-list").textContent,/External keyboard \(English\)/);
  await view.click(extras[1]);
  assert.equal(find(".kit-extras + label"), null);
  assert.doesNotMatch(find(".kit-list").textContent, /External keyboard/);
  await pick("Nina");
  assert.equal(find("#equipment-street, #equipment-postcode, #equipment-city, .kit-extras, .demo-check"), null);
  assert.equal(find('input[value="MacBook"]'), null);
  assert.equal(button(view, "Create sample label"), undefined);
  assert.match(find(".kit-list").textContent, /Lenovo \(German keyboard\).*Charger/);
  assert.match(find(".joiner").textContent, /IT office/);
  await pick("Sam");
  await pick("MacBook");
  await select(view, ".kit-layout select", "English");
  await click(view, "Request office pickup");
  assert.match(status(view), /MacBook.*office/);
  assert.match(trace(view), /MacBook \(English keyboard\).*Charger/);
  assert.equal(find(".demo-field, .kit-extras"), null);
  await pick("Mia");
  assert.equal(find("#equipment-street").value, "Example Street 12");
  assert.ok(find('input[value="MacBook"]'));
  assert.ok(view.container.querySelectorAll(".kit-extras input:checked").length === 0);
  await type(view, "#equipment-street", " ");
  await click(view,"Check address");
  assert.match(status(view),/street and house number/);
  await type(view,"#equipment-street","Example Street 3");
  await click(view,"Check address");
  await click(view,"Submit request");
  assert.ok(find(".equipment-options").disabled);
  assert.match(trace(view),/Ship to Mia.*Charger/);
});

test("Swiss deliveries check the country, send customs data once and group selected parcels", async (t) => {
  const view = await demo(t, "equipment");
  const find = (selector) => view.container.querySelector(selector);
  await view.click(find('input[value="Mia"]'));
  assert.equal(find("#equipment-city").value, "Zürich");
  await type(view, "#equipment-postcode", "1020");
  await click(view, "Check address");
  assert.match(status(view), /does not recognise/);
  assert.equal(button(view, "Submit request"), undefined);
  await click(view, "Restore sample postal code");
  assert.equal(find("#equipment-postcode").value, "8001");
  await click(view, "Check address");
  await click(view, "Submit request");
  assert.match(status(view), /Swiss customs declaration/);
  assert.doesNotMatch(trace(view), /customs declaration/);
  await click(view, "Create sample label");
  assert.match(trace(view), /carrier API.*customs declaration.*Switzerland/);
  assert.ok(button(view, "Create sample label").disabled);
  const boxes = [...view.container.querySelectorAll(".demo-pickup input")];
  assert.equal(boxes.length, 3);
  assert.ok(boxes[0].checked);
  await view.click(boxes[0]);
  assert.ok(button(view, "Book sample pickup").disabled);
  await view.click(boxes[0]);
  await view.click(boxes[1]);
  await click(view, "Book sample pickup");
  assert.match(status(view), /tomorrow during office hours.*2 parcels/);
  assert.equal(button(view, "Book sample pickup"), undefined);
  assert.ok(find(".demo-pickup fieldset").disabled);
  assert.match(trace(view), /Selected labels: SAMPLE-LBL-0417, SAMPLE-LBL-0416/);
  assert.doesNotMatch(trace(view), /SAMPLE-LBL-0415/);
  await view.click(find('input[value="Nina"]'));
  assert.equal(find(".demo-pickup"), null);
  assert.doesNotMatch(find(".demo-aside").textContent, /carrier API|customs/i);
});

test("a timeout holds Swiss pickup until lookup and never resends customs data", async (t) => {
  const view = await demo(t, "equipment");
  const find = (selector) => view.container.querySelector(selector);
  await view.click(find('input[value="Mia"]'));
  await click(view, "Check address");
  await click(view, "Submit request");
  await view.click(find('.demo-aside input[type="checkbox"]'));
  await click(view, "Create sample label");
  await click(view, "Retry label purchase");
  assert.equal(find(".demo-pickup"), null);
  await click(view, "Reconcile with carrier");
  assert.equal(trace(view).match(/customs declaration/g)?.length, 1);
  assert.ok(find(".demo-pickup"));
  await click(view, "Reset demo");
  assert.equal(find(".demo-pickup"), null);
  assert.doesNotMatch(find(".demo-aside").textContent, /customs/);
});

test("the gallery has nine fictional demos and eight independent contributions", () => {
  assert.equal(workProjects.length, 9);
  assert.equal(furtherProjects.length, 8);
  assert.doesNotMatch(JSON.stringify([...workProjects, ...furtherProjects]), /refurbed|internal pilot|production use/i);
  for (const item of workProjects) assert.match(item.context, /Fictional scenario/);
});
