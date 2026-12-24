import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import path from "node:path";

assert.ok(process.env.PLAYWRIGHT_MODULE, "PLAYWRIGHT_MODULE is required");
const { chromium } = await import(
  pathToFileURL(process.env.PLAYWRIGHT_MODULE).href
);
const baseURL = process.env.VERIFY_URL || "http://127.0.0.1:4332";
const evidence = process.env.HILL_EVIDENCE_DIR;
if (evidence) await mkdir(evidence, { recursive: true });
const results = [];
let server, closed, browser;
try {
  if (!process.env.VERIFY_URL) {
    server = spawn(
      process.execPath,
      [
        "node_modules/next/dist/bin/next",
        "start",
        "--hostname",
        "127.0.0.1",
        "--port",
        "4332",
      ],
      { stdio: "ignore" },
    );
    closed = once(server, "close");
    let ready = false;
    for (let attempt = 0; attempt < 100; attempt++) {
      if (server.exitCode !== null) throw Error("Verification server exited");
      try {
        ready = (await fetch(baseURL)).ok;
      } catch {
        /* Server is starting. */
      }
      if (ready) break;
      await delay(100);
    }
    assert.ok(ready, "verification server is ready");
  }
  browser = await chromium.launch({ headless: true });
  // Each viewport and theme has its own browser context, so they run side by side.
  const run = async ([width, height, theme]) => {
    const context = await browser.newContext({
      viewport: { width, height },
      colorScheme: theme,
      reducedMotion: "reduce",
    });
    try {
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const settle = () =>
        page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
        );
      // Reach controls with Tab, then activate them with the keyboard. No click,
      // programmatic focus, selectOption or direct state mutation is used.
      async function tabTo(locator) {
        assert.equal(await locator.count(), 1, "unique keyboard target");
        assert.ok(await locator.isVisible(), "keyboard target is visible");
        assert.ok(await locator.isEnabled(), "keyboard target is enabled");
        for (let count = 0; count < 100; count++) {
          if (await locator.evaluate((node) => node === document.activeElement))
            return;
          await page.keyboard.press("Tab");
        }
        throw Error("Tab could not reach " + (await locator.textContent()));
      }
      async function key(locator, key = "Enter") {
        if ((await locator.getAttribute("type")) === "radio") {
          const name = await locator.getAttribute("name");
          const group = page.locator(`input[type="radio"][name="${name}"]`);
          const checked = page.locator(
            `input[type="radio"][name="${name}"]:checked`,
          );
          await tabTo((await checked.count()) ? checked : group.first());
          for (let step = 0; step < (await group.count()); step++) {
            if (
              await locator.evaluate((node) => node === document.activeElement)
            )
              break;
            await page.keyboard.press("ArrowRight");
          }
          assert.ok(
            await locator.evaluate((node) => node === document.activeElement),
            "radio reached with arrow keys",
          );
        } else await tabTo(locator);
        await page.keyboard.press(key);
        await settle();
        assert.ok(
          await page.evaluate(
            () =>
              document.activeElement !== document.body &&
              !document.activeElement.disabled,
          ),
          "focus survives each action",
        );
      }
      const button = (name) => page.getByRole("button", { name, exact: true });
      const status = async (text) => {
        await page.waitForFunction(
          (needle) =>
            document
              .querySelector(".work-demo-frame [role=status]")
              ?.textContent.includes(needle),
          text,
        );
        await settle();
        assert.ok(
          await page
            .locator(".demo-status")
            .allTextContents()
            .then((items) => items.some((item) => item.includes(text))),
          "visible status matches announcement",
        );
      };
      async function snapshot(name) {
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          "state fits viewport",
        );
        if (evidence)
          await page.locator(".work-demo-frame").screenshot({
            path: path.join(evidence, `keyboard-${name}-${width}-${theme}.png`),
          });
        if (evidence)
          await page.screenshot({
            path: path.join(
              evidence,
              `keyboard-${name}-${width}-${theme}-viewport.png`,
            ),
          });
      }
      await page.goto(baseURL + "/workprojects", { waitUntil: "networkidle" });
      const slugs = {
        equipment: "equipment-handover",
        platform: "ai-code-reviewer",
        support: "ai-support-drafts",
        devices: "laptop-provisioning",
        lifecycle: "employee-lifecycle",
        access: "guest-access",
        connections: "oauth-broker",
        scheduler: "meeting-scheduling",
        training: "git-course",
      };
      const arrive = (id) =>
        page.waitForFunction(
          ({ path, start }) =>
            location.pathname === path &&
            document
              .querySelector(".work-demo-frame [role=status]")
              ?.textContent.startsWith(start),
          {
            path: `/workprojects/${slugs[id]}`,
            start: {
              equipment: "Equipment handover.",
              platform: "AI code reviewer.",
              support: "AI support drafts.",
              devices: "Laptop provisioning.",
              lifecycle: "Employee lifecycle.",
              access: "Guest access.",
              connections: "OAuth broker.",
              scheduler: "Meeting scheduling.",
              training: "Git course.",
            }[id],
          },
        );
      // Type-ahead picks an option on a closed native select on every
      // platform; arrow keys open the menu instead in macOS Chromium.
      async function choose(locator, text) {
        await tabTo(locator);
        await page.keyboard.type(text);
        await settle();
      }
      const check = (name) => page.getByRole("checkbox", { name, exact: true });
      const radio = (name) => page.getByRole("radio", { name, exact: true });
      // The first case study opens from the index. After that the picker in the
      // shared layout leads to each one: a list on desktop, chips on phones.
      for (const [index, id] of Object.keys(slugs).entries()) {
        const links = page.locator(
          index === 0 ? ".work-cases a" : ".work-selector-list a",
        );
        await tabTo(links.nth(index));
        await page.keyboard.press("Enter");
        await arrive(id);
        await settle();
        assert.equal(
          await page
            .locator('.work-selector-list a[aria-current="page"]')
            .count(),
          1,
          "the picker marks the open case study",
        );
        // Arriving from another page starts at the top, before the skip link.
        if (index > 0)
          assert.ok(
            await links
              .nth(index)
              .evaluate((node) => node === document.activeElement),
            "the picker keeps focus between case studies",
          );
        assert.ok(
          await page
            .locator("#case-study-title")
            .evaluate((node) => {
              const { top, bottom } = node.getBoundingClientRect();
              return top >= 0 && bottom <= innerHeight;
            }),
          "the title is in view after navigation",
        );
        const frame = page.locator(".work-demo-frame");
        assert.equal(
          await frame.locator(".work-trace li").count(),
          0,
          "a newly selected demo starts with an empty trace",
        );
        if (id === "training") {
          const live = await frame.locator("[role=status]").textContent();
          assert.match(live, /Git course\. Work through a short original Git exercise/);
          assert.doesNotMatch(live, /Connect the workspace|revoked/);
        }
        if (id === "equipment") {
          await key(radio("Nina"),"Space");
          assert.equal(await page.locator("#equipment-street, .kit-extras, .joiner-laptops").count(),0);
          await key(radio("Sam"),"Space");
          await key(radio("MacBook"),"Space");
          await key(button("Request office pickup"));
          await status("at the office");
          await key(radio("Alex"),"Space");
          await key(radio("MacBook"),"Space");
          await choose(page.getByLabel("Laptop keyboard layout"),"English");
          await key(check("External keyboard"),"Space");
          assert.equal(await page.getByLabel("External keyboard layout").inputValue(),"German");
          assert.match(await page.locator(".kit-list").textContent(),/MacBook.*English.*Charger.*External keyboard.*German/);
          await key(button("Check address"));
          await status("belongs to Wien");
          await key(button("Use suggestion"));
          await key(button("Submit request"));
          await status("checked the address again");
          await key(check("Simulate a carrier timeout"), "Space");
          await key(button("Create sample label"));
          await status("outcome unknown");
          assert.ok(await button("Create sample label").isDisabled());
          await key(button("Retry label purchase"));
          await status("Retry refused");
          await key(button("Reconcile with carrier"));
          await status("no second label");
          await key(radio("Mia"),"Space");
          await key(button("Check address"));
          await key(button("Submit request"));
          await status("Swiss customs declaration");
          await key(button("Create sample label"));
          await status("SAMPLE-LBL-0417 recorded");
          await key(page.locator('.demo-pickup input[value="SAMPLE-LBL-0416"]'),"Space");
          await key(button("Book sample pickup"));
          await status("collect 2 parcels");
        } else if (id === "platform") {
          await key(check("Hide an instruction to the reviewer in the diff"), "Space");
          await key(check("Restart the review service mid-review"), "Space");
          await key(button("Open pull request"));
          await status("missing tenant check");
          assert.ok(await button("Merge sample pull request").isDisabled());
          await key(button("Replay the webhook"));
          await status("Replay ignored");
          await key(check("Approve as the human reviewer"), "Space");
          await key(button("Merge sample pull request"));
          await status("No repository was changed");
        } else if (id === "support") {
          await key(button("Generate sample draft"));
          assert.ok(await button("Accept reviewed draft").isDisabled());
          await key(check("I have reviewed this sample reply"), "Space");
          await key(button("Accept reviewed draft"));
          await status("Nothing has been sent");
          await choose(page.locator("#support-source"), "Reo");
          assert.equal(await page.locator("#support-source").inputValue(), "reopened");
          await key(button("Generate sample draft"));
          assert.doesNotMatch(
            await page
              .getByRole("textbox", { name: "Editable reply draft" })
              .inputValue(),
            /similar resolved case/,
          );
          assert.ok(await button("Accept reviewed draft").isDisabled());
        } else if (id === "devices") {
          await key(button("Power on sample laptop"));
          await status("Current installer loaded");
          await key(radio("Personal or local account"), "Space");
          await key(button("Continue setup"));
          await status("Setup stopped");
          await key(radio("Work account"), "Space");
          await key(button("Continue setup"));
          await status("Signed in with a work account");
          await key(check("Simulate an app install failure"), "Space");
          await key(button("Install required apps"));
          await status("One app failed");
          await key(button("Retry failed app"));
          await status("All required apps installed");
          await key(button("Run setup scripts"));
          await status("no device was enrolled");
        } else if (id === "lifecycle") {
          await key(button("Run sample workflow"));
          await status("Partially completed");
          await key(button("Retry with service available"));
          await status("All sample steps confirmed");
          await choose(
            page.getByRole("combobox", { name: "Example event" }),
            "Group",
          );
          assert.equal(await page.locator("#lifecycle-event").inputValue(), "future");
          await key(button("Run sample workflow"));
          await status("Preparation preserved");
        } else if (id === "access") {
          await key(button("Submit sample request"));
          await status("Pending approval");
          assert.ok(
            await button("Simulate approval").evaluate(
              (node) => node === document.activeElement,
            ),
            "disabled submit hands focus to approval",
          );
          await key(button("Simulate rejection"));
          await status("remains ungranted");
          await key(button("Reset demo"));
          await key(button("Submit sample request"));
          await key(button("Simulate approval"));
          await status("No real permissions changed");
          assert.ok(
            await button("Follow the guest's link").evaluate(
              (node) => node === document.activeElement,
            ),
            "approval hands focus to the next action",
          );
          await key(button("Follow the guest's link"));
          await status("directly");
          assert.ok(
            await frame
              .locator(".demo-status")
              .evaluate((node) => node === document.activeElement),
            "the finished flow focuses its result",
          );
        } else if (id === "connections") {
          assert.ok(await button("Run sample sync").isDisabled());
          await key(button("Connect sample workspace"));
          await key(button("Run sample sync"));
          assert.equal(
            await frame.locator(".demo-document-list li").count(),
            3,
          );
          await key(button("Revoke sample connection"));
          await status("revoked");
          assert.ok(await button("Run sample sync").isDisabled());
          assert.equal(await frame.locator(".demo-document-list").count(), 0);
          await key(button("Let the script ask anyway"));
          await status("refused the script's token request");
        } else if (id === "scheduler") {
          assert.ok(await button("Prepare sample event").isDisabled());
          await key(page.getByRole("radio", { name: /Cedar/ }), "Space");
          await key(button("Prepare sample event"));
          await status("10:00 in Cedar");
          await key(radio("09:00"), "Space");
          await status("occupied");
          assert.ok(await button("Prepare sample event").isDisabled());
          await key(button("Add Sam to Design"));
          await key(button("Run reconciliation"));
          await status("three future occurrences");
        } else {
          await key(radio("git clone"), "Space");
          await key(button("Check answer"));
          await status("does not solve");
          await key(radio("git status"), "Space");
          await key(button("Check answer"));
          await key(button("Next step"));
          await key(radio("git restore wrong-file.md"), "Space");
          await key(button("Check answer"));
          await key(button("Next step"));
          await key(radio("git switch -c feature/course-update"), "Space");
          await key(button("Check answer"));
          await key(button("Next step"));
          await key(
            radio("A description of the change and what you checked"),
            "Space",
          );
          await key(button("Check answer"));
          await key(button("Finish exercise"));
          await status("does not record a course completion");
          await key(button("Try the exercise again"));
          assert.ok(await button("Check answer").isDisabled());
        }
        assert.ok(
          (await frame.locator(".work-trace li").count()) > 0,
          "actions write to the trace",
        );
        await snapshot(id);
        await key(button("Reset demo"));
        assert.equal(
          await page.locator(".work-trace li").count(),
          0,
          "reset clears the trace",
        );
        if (id === "equipment")
          assert.equal(
            await page.locator("#equipment-postcode").inputValue(),
            "1020",
          );
        if (id === "platform")
          assert.ok(await button("Merge sample pull request").isDisabled());
        if (id === "devices")
          assert.ok(await button("Power on sample laptop").isEnabled());
        if (id === "support")
          assert.equal(await page.locator("textarea").count(), 0);
        if (id === "lifecycle")
          assert.equal(
            await page.locator("#lifecycle-event").inputValue(),
            "returning",
          );
        if (id === "scheduler")
          assert.ok(await button("Prepare sample event").isDisabled());
        if (id === "access")
          assert.ok(await button("Submit sample request").isEnabled());
        if (id === "connections")
          assert.ok(await button("Run sample sync").isDisabled());
        if (id === "training")
          assert.ok(await button("Check answer").isDisabled());
        results.push({
          width,
          height,
          theme,
          demo: id,
          keyboardOnly: true,
          stateFlow: "PASS",
          reset: "PASS",
        });
        console.log(
          `PASS ${width} ${theme} ${id}: keyboard selection, state flow, focus and reset`,
        );
      }
      await tabTo(page.locator(".work-pager a").last());
      await page.keyboard.press("Enter");
      await arrive("equipment");
      await settle();
      assert.equal(
        await page.evaluate(() => document.activeElement?.id),
        "case-study-title",
        "Next moves focus to the new title",
      );
      await page.goBack();
      await arrive("training");
      await page.goBack();
      await arrive("scheduler");
      await page.goForward();
      await arrive("training");
      await settle();
      const historyStatus = await page
        .locator(".work-demo-frame [role=status]")
        .textContent();
      assert.match(
        historyStatus,
        /Git course\. Work through a short original Git exercise/,
      );
      assert.doesNotMatch(historyStatus, /Connect the workspace|revoked/);
      // Addresses from before the case studies had their own pages.
      for (const id of ["platform", "training"]) {
        await page.goto(`${baseURL}/workprojects#${id}`);
        await arrive(id);
      }
      await page.goto(`${baseURL}/workprojects#townhall`);
      await settle();
      assert.equal(new URL(page.url()).pathname, "/workprojects");
      assert.deepEqual(errors, [], "no browser runtime errors");
    } finally {
      await context.close();
    }
  };
  const settled = await Promise.allSettled(
    [
      [390, 844, "light"],
      [390, 844, "dark"],
      [1440, 900, "light"],
      [1440, 900, "dark"],
    ].map(run),
  );
  const failures = settled.filter(({ status }) => status === "rejected");
  if (failures.length)
    throw new AggregateError(
      failures.map(({ reason }) => reason),
      failures.map(({ reason }) => reason.stack).join("\n"),
    );
  if (evidence)
    await writeFile(
      path.join(evidence, "keyboard-report.json"),
      JSON.stringify(
        {
          recordedAt: new Date().toISOString(),
          historyAnnouncementsVerified: true,
          results,
        },
        null,
        2,
      ),
    );
} finally {
  await browser?.close();
  if (server) {
    server.kill();
    const timer = setTimeout(() => server.kill("SIGKILL"), 3000);
    try {
      await closed;
    } finally {
      clearTimeout(timer);
    }
  }
}
