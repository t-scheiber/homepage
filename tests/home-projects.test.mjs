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
  assert.ok(category("Recent").checked);
  assert.deepEqual(links(), [
    "/codingprojects#hotel-reels",
    "/codingprojects#postcanoe",
    "/codingprojects#trypost",
    "/codingprojects#picture-books",
    "/codingprojects",
  ]);
  await view.click(category("Work"));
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
    /fictional Austrian address/,
  );
  assert.ok(container.querySelector('a[href="/certifications"]'));
  assert.ok(container.querySelector('a[href^="mailto:"]'));
  const about = container.querySelector(".home-about");
  assert.equal(
    about.querySelector('a[href="https://flottenfuchs.at/"]').textContent,
    "Flottenfuchs",
  );
  assert.equal(
    about.querySelector('a[href="https://www.aufzug-heiszenberger.at/"]')
      .textContent,
    "Heißenberger Aufzüge",
  );
  assert.equal(about.querySelector("time").dateTime, "2027-01-07");
  assert.doesNotMatch(projects.textContent, /Flottenfuchs|Heißenberger/i);
  assert.doesNotMatch(container.textContent, /open to.*roles/i);
});

test("project links land on visible, named examples without private URLs", async (t) => {
  const { default: Projects } = await applicationModule(
    "app/codingprojects/page.tsx",
  );
  const { container, click } = await render(t, Projects);
  for (const link of container.querySelectorAll(".project-index a")) {
    assert.ok(container.querySelector(link.hash));
  }
  for (const id of ["hotel-reels", "postcanoe", "trypost", "picture-books"]) {
    const card = container.querySelector(`article#${id}`);
    assert.equal(card.closest("details"), null);
    assert.equal(
      card.getAttribute("aria-labelledby"),
      card.querySelector("h3").id,
    );
    assert.equal(card.querySelector("a"), null);
    const question = card.querySelector("details");
    await click(question.querySelector("summary"));
    assert.ok(question.open);
    assert.ok(question.querySelector("p").textContent.trim());
  }
  assert.match(
    container.querySelector("#postcanoe").textContent,
    /in development/,
  );
  assert.match(container.querySelector("#postcanoe").textContent, /TryPost/);
  assert.ok(
    container.querySelector('#ai-video a[href^="https://aivideogeneration."]'),
  );
  for (const id of ["hotel-reels", "trypost"]) {
    const link = container.querySelector(`#ai-video a[href="#${id}"]`);
    assert.equal(link.target, "");
    assert.ok(container.querySelector(link.hash));
  }
});
