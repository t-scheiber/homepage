# CV updates

The master CV lives in `career-workspace/services/cv`. The website PDF is a generated
copy. Do not edit it independently or copy a tailored application CV over it.

Build the website variant from a private copy of the CV source. The public version uses high-level employment bullets and describes the browser examples as portfolio demos. Preserve unrelated work history, education and contact fields. The private application CV can include more detail and must never overwrite the public version.

Use the private CV exporter to generate the PDF, profile and asset checksums together. The website tests check the PDF fingerprint, public profile and project attribution. Review both rendered pages and extracted text before publishing. A local variant can set the sourceDirty flag in the export metadata.

The site changes by itself at midnight in Vienna on 7 January 2027. `lib/job-change.ts`
holds the date, `lib/employment.ts` adds the new job, and `proxy.ts` serves
`ScheiberThomasCV-2027-01-07.pdf` at the normal CV address. At the next CV export after
that date, replace the normal PDF and profile, then remove those three files, the dated
PDF and their tests.

Only the explicit public projection belongs here. Never copy the private
`applicant-facts.json`, application answers, employer evidence or submitted documents
into this public repository. Publish changes through the normal PR and deployment
checks. LinkedIn profile edits must be verified separately in the signed-in profile.
