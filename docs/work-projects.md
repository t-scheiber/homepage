# Work projects

The gallery contains nine interactive examples and eight shorter project summaries. Keep the existing slugs and legacy fragment links when revising a demo. The index, demo pages and social previews share the copy in `lib/work-projects.ts`.

## Public copy

Use fictional scenarios. Describe what visitors can try, how the choices differ and what happens next. Use individual contribution statements for the shorter summaries. Keep employer-specific details in the private career workspace. Review metadata, diagrams, event logs, downloadable files and social previews along with the page text.

## Interactive demos

Keep sample data in the browser. Use reserved example domains. No action should send a message, buy a label, sign in, modify a repository or contact a third-party service. The examples include conditional equipment selection, code review, support drafts, device setup, a staff checklist, folder access, temporary permissions, meeting scheduling and a Git exercise.

A demo lives in `components/work-demos/`. Wrap it in the shared frame so keyboard navigation, announcements, reset and the event log work consistently. The homepage and equipment demo share the fictional profiles in `lib/onboarding.ts`. Static previews under `public/files/work-projects/` are separate from the interactive components.

## Validation

Run lint, type check, production build and tests using the repository's Node 26 runtime. Component tests cover state transitions, approval gates, the trace and the pager. `scripts/verify-work-keyboard.mjs` drives every demo by keyboard at 390 and 1440 pixels in both themes. Inspect desktop and mobile layouts in light and dark themes, including 320px width. Keep fictional data and local-only behavior intact when adding new scenarios.
