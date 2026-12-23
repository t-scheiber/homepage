import assert from "node:assert/strict";
import test from "node:test";
import { applicationModule, render, act } from "./component-harness.mjs";
const { default: HomeTrace } = await applicationModule(
  "components/HomeTrace.tsx",
);

const status = (view) =>
  view.container.querySelector('[role="status"]').textContent;
const button = (view, text) =>
  [...view.container.querySelectorAll("button")].find(
    (node) => node.textContent.trim() === text,
  );
const submit = (view) =>
  act(async () => {
    view.container
      .querySelector("form")
      .dispatchEvent(
        new view.window.Event("submit", { bubbles: true, cancelable: true }),
      );
  });

test("home trace blocks an incomplete address and never buys a second label", async (t) => {
  const view = await render(t, HomeTrace);
  await submit(view);
  assert.match(status(view), /Shipment blocked.*No label was requested/);
  assert.equal(
    view.container.querySelector("input").getAttribute("aria-invalid"),
    "true",
  );
  await view.click(button(view, "Use a valid sample"));
  await submit(view);
  assert.match(status(view), /Address accepted/);
  await view.click(button(view, "Prepare sample label"));
  assert.match(status(view), /Further labels are locked/);
  assert.equal(view.container.querySelector("input").disabled, true);
  await view.click(button(view, "Simulate timeout"));
  assert.match(status(view), /carrier timed out/);
  await view.click(button(view, "Find label"));
  assert.match(status(view), /No second label was created/);
  assert.equal(view.container.querySelectorAll('[data-done="true"]').length, 3);
  const link = view.container.querySelector(
    'a[href="/workprojects/equipment-handover"]',
  );
  assert.ok(link, "the widget links to the full demo");
});

test("the shipping demo keeps focus on its primary action and blocks a duplicate purchase", async (t) => {
  const view = await render(t, HomeTrace);
  await submit(view);
  const valid = button(view, "Use a valid sample");
  valid.focus();
  await view.click(valid);
  await act(async () => new Promise((resolve) => setTimeout(resolve, 5)));
  assert.equal(view.document.activeElement, button(view, "Check address"));
  await submit(view);
  const prepare = button(view, "Prepare sample label");
  prepare.focus();
  await view.click(prepare);
  await act(async () => new Promise((resolve) => setTimeout(resolve, 5)));
  assert.equal(view.document.activeElement, button(view, "Simulate timeout"));
  await view.click(button(view, "Simulate timeout"));
  const retry = button(view, "Retry purchase");
  retry.focus();
  await view.click(retry);
  await act(async () => new Promise((resolve) => setTimeout(resolve, 5)));
  assert.equal(view.document.activeElement, button(view, "Find label"));
  assert.match(status(view), /Retry blocked/);
  assert.equal(view.container.querySelector("input").disabled, true);
  assert.equal(
    view.container.querySelector(".shipment-lid text").textContent,
    "1020",
  );
  await view.click(button(view, "Find label"));
  assert.match(status(view), /No second label was created/);
  await view.click(button(view, "Start again"));
  assert.equal(view.container.querySelector("input").value, "10");
  assert.equal(view.container.querySelector("input").disabled, false);
  assert.equal(view.container.querySelectorAll('[data-done="true"]').length, 0);
});
