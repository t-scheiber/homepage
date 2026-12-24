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

async function enterInvalidAddress(view) {
  await submit(view);
  const field = view.container.querySelector('input[inputmode="numeric"]');
  await act(async () => {
    Object.getOwnPropertyDescriptor(
      view.window.HTMLInputElement.prototype,
      "value",
    ).set.call(field, "10");
    field.dispatchEvent(new view.window.Event("input", { bubbles: true }));
  });
}

test("home trace blocks an incomplete address and never buys a second label", async (t) => {
  const view = await render(t, HomeTrace);
  await enterInvalidAddress(view);
  await submit(view);
  assert.match(status(view), /Shipment blocked.*No label was requested/);
  assert.equal(
    view.container
      .querySelector('input[inputmode="numeric"]')
      .getAttribute("aria-invalid"),
    "true",
  );
  await view.click(button(view, "Use a valid sample"));
  await submit(view);
  assert.match(status(view), /Address accepted/);
  await view.click(button(view, "Prepare sample label"));
  assert.match(status(view), /Further labels are locked/);
  assert.equal(view.container.querySelector(".shipment-address"), null);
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
  await enterInvalidAddress(view);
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
  assert.equal(view.container.querySelector(".shipment-address"), null);
  assert.equal(
    view.container.querySelector(".shipment-lid text").textContent,
    "1020",
  );
  await view.click(button(view, "Find label"));
  assert.match(status(view), /No second label was created/);
  await view.click(button(view, "Start again"));
  assert.equal(
    view.container.querySelector(".joiner-people input:checked").value,
    "Alex",
  );
  assert.equal(view.container.querySelector("input").disabled, false);
  assert.equal(view.container.querySelectorAll('[data-done="true"]').length, 0);
});

test("the homepage switches between office pickup and a fully configurable shipment", async (t) => {
  const view = await render(t, HomeTrace);
  const find = (selector) => view.container.querySelector(selector);
  await view.click(find('[value="Nina"]'));
  assert.equal(find('[value="MacBook"]'), null);
  assert.equal(find(".shipment-address, .kit-extras, .shipment-pin"), null);
  assert.match(find(".joiner-delivery").textContent, /IT office/);
  await view.click(find('[value="Sam"]'));
  await view.click(find('[value="MacBook"]'));
  await submit(view);
  assert.match(status(view), /MacBook.*office/);
  assert.equal(find(".shipment-address, .kit-extras, .shipment-pin"), null);
  await submit(view);
  await view.click(find('[value="Mia"]'));
  await view.click(find('[value="MacBook"]'));
  await submit(view);
  assert.equal(
    view.container.querySelectorAll(".shipment-address input").length,
    3,
  );
  await submit(view);
  assert.match(status(view), /customs declaration through the carrier API/);
  assert.equal(view.container.querySelectorAll(".kit-extras input").length, 4);
  await view.click(view.container.querySelectorAll(".kit-extras input")[1]);
  assert.equal(view.container.querySelectorAll(".kit-layout select").length, 2);
  assert.match(
    find(".handover-summary").textContent,
    /MacBook.*Charger.*External keyboard/,
  );
  await view.click(button(view, "Reset"));
  assert.equal(find(".joiner-people input:checked").value, "Alex");
  assert.doesNotMatch(
    find(".handover-summary").textContent,
    /MacBook|External keyboard/,
  );
});
