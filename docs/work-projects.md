# Work projects

The `/workprojects` page lists nine case studies and eight further project summaries. Each case study has its own page at `/workprojects/<slug>`, with the slug set in `lib/work-projects.ts`. Do not change a slug once it is published. Each case study follows the same order: the problem, the constraints, how the real system works, an interactive rebuild with an "Under the hood" trace, the options weighed (ruled out and chosen), what was built, what shipped and how it was checked. The homepage and sitemap link to the page.

## Content and confidentiality

Edit `lib/work-projects.ts` for public copy. Contributions are grounded in project documentation and authored, merged changes reviewed in GitLab. Repository presence alone does not establish ownership, adoption or impact. Do not imply sole ownership of shared work or add unverified impact claims. The Git/deployment platform remains a pilot.

"How I checked it" may quote validation recorded in merged merge requests, such as test counts or sandbox checks. Do not publish business figures: employee, device, ticket or shipment counts, savings or adoption numbers.

Framework labels describe the original projects. For example, training uses Vue and TypeScript, although its portfolio reconstruction runs in React.

All demo interfaces are original, simplified reconstructions. They use fictional names, sample states, generic resources and reserved example email addresses. Do not include employer branding, internal domains, repository paths, staff information, customer details, credentials, private code or architecture diagrams. The flow diagrams stay at the level of named steps. Research notes and company materials stay outside this repository.

## Interactive demos

One picker serves every width: a vertical list on desktop, a scrolling row of chips on phones. Previous and Next links step through the case studies. `components/DemoFrame.tsx` wraps the demo with its toolbar, trace and live region. Each component in `components/work-demos/` keeps its own local state; opening another case study or resetting the demo clears that state and the trace. No demo calls a work API, AI provider, calendar, shipping carrier or identity service.

Demos write to the trace with `useTrace()` from `Shared.tsx`, only from event handlers. Each line names the component that acted (`form`, `server`, `worker`, `carrier`, and so on) and says what it checked, recorded or refused.

- The equipment demo and homepage share four fictional HR profiles in `lib/onboarding.ts`. Use sample allowances and keep employer eligibility policies out of the repository. Each starter gets a laptop and charger. Remote starters enter a delivery address and can add accessories. Office pickup skips shipping. Alex’s Austrian address starts with a city mismatch. Mia’s Swiss shipment illustrates automatic customs submission with the label request. Only confirmed labels can join a simulated pickup for the next day. A timeout requires a lookup before the request can continue.
- AI code reviewer: a pull request whose tests pass but whose tenant check is broken, an injected instruction, a restart mid-review, an unsupported finding dropped by the validator, a replayed webhook and a human merge gate.
- Support: unchanged or reopened source, extraction log with skipped and failed items, deterministic sample reply, editable draft and human review gate. Nothing is sent.
- Laptop provisioning: network boot, refused personal setup, required apps with a simulated install failure, its log and detection rule, retry of the failed app only, setup scripts.
- Lifecycle: return, departure and future-start scenarios, assigned-equipment check, partial failure and a retry that skips finished steps.
- Guest access: the flow before and after the invitation-link fix, new and existing guests, separate pending, approved and rejected states.
- OAuth broker: encrypted storage row, short-lived access for a script, staged migration of a legacy row, revoke and a refused request.
- Scheduling: time-dependent room availability, a blocked conflicting booking and reconciliation of a new member into future occurrences only.
- Git course: original exercises including recovering from an edit to the wrong file, explanatory feedback and retry.

Further projects use native disclosure elements for contribution details. Existing source imagery in `public/files/work-projects/` remains available. `scripts/create-work-project-demos.mjs` is the legacy static preview generator, not the implementation of these demos.

## Validation

Run lint, type check, production build and tests using the repository's Node 26 runtime. Component tests cover state transitions, approval gates, the trace and the pager. `scripts/verify-work-keyboard.mjs` drives every demo by keyboard at 390 and 1440 pixels in both themes. Inspect desktop and mobile layouts in light and dark themes, including 320px width. Keep fictional data and local-only behavior intact when adding new scenarios.
