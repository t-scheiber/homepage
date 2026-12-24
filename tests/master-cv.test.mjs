import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

test("website CV matches its master export", () => {
  const metadata = JSON.parse(readFileSync(new URL("../lib/professional-profile.json", import.meta.url), "utf8"));
  const pdf = readFileSync(new URL("../public/files/pdf/ScheiberThomasCV.pdf", import.meta.url));
  assert.equal(createHash("sha256").update(pdf).digest("hex"), metadata.pdfSha256);
  assert.equal(metadata.source, "career-workspace/services/cv");
  for (const privateField of ["phone", "notice", "writing_rules", "work_authorization", "side_job_availability"]) {
    assert.equal(Object.hasOwn(metadata.profile, privateField), false);
  }
});

test("the public CV keeps work history separate from demo descriptions", async () => {
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const metadata = JSON.parse(readFileSync("lib/professional-profile.json", "utf8"));
  const bytes = new Uint8Array(readFileSync("public/files/pdf/ScheiberThomasCV.pdf"));
  const task = getDocument({ data: bytes, useSystemFonts: true });
  try {
    const pdf = await task.promise;
    assert.equal(pdf.numPages, 2);
    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      pages.push((await page.getTextContent()).items.map(item => item.str).join(" ").replaceAll(/\s+/g, " "));
      const annotations = await page.getAnnotations();
      for (const link of annotations) assert.doesNotMatch(link.url ?? "", /\/workprojects/);
    }
    const job = metadata.profile.employment.find(item => item.employer.startsWith("Refurbed"));
    assert.ok(job);
    assert.match(pages[0], /Refurbed/);
    assert.match(pages[1], /Portfolio demo/);
    assert.doesNotMatch(pages[1], /Refurbed/i);
    assert.doesNotMatch([pages[0], metadata.profile.about, ...job.cv_bullets].join(" "), /two-person|existing company hardware|Forgejo|internal pilot/i);
  } finally {
    await task.destroy();
  }
});
