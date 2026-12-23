import assert from "node:assert/strict";
import test from "node:test";
import { applicationModule, render } from "./component-harness.mjs";

const { default: Home } = await applicationModule("app/page.tsx");

test("project categories keep the relevant links and leave the demo alone", async (t) => {
  const view = await render(t, Home);
  const { container } = view;
  const projects = container.querySelector(".home-projects");
  const category = (name) => projects.querySelector(`input[value="${name}"]`);
  const links = () =>
    [...projects.querySelectorAll("a")].map((a) => a.getAttribute("href"));
  assert.ok(category("Work").checked);
  assert.deepEqual(links(), [
    "/workprojects/ai-code-reviewer",
    "/workprojects/ai-support-drafts",
    "/workprojects/laptop-provisioning",
    "/workprojects",
  ]);

  await view.click(
    container.querySelector('.home-trace button[type="submit"]'),
  );
  await view.click(category("Apps"));
  assert.deepEqual(links(), [
    "/codingprojects#wohnly",
    "/codingprojects#ai-video",
    "/codingprojects#rock-paper-scissors",
    "/codingprojects",
  ]);
  await view.click(category("Websites"));
  assert.equal(links().at(-1), "/otherprojects");
  const sites = projects.querySelectorAll('a[target="_blank"]');
  assert.equal(sites.length, 3);
  for (const site of sites) {
    assert.match(site.href, /^https:\/\//);
    assert.match(site.rel, /noopener/);
  }
  assert.match(
    container.querySelector('[role="status"]').textContent,
    /Shipment blocked/,
  );
  assert.ok(container.querySelector('a[href="/certifications"]'));
  assert.ok(container.querySelector('a[href^="mailto:"]'));
  assert.doesNotMatch(container.textContent, /open to.*roles/i);
});
