export type DemoId =
  | "equipment"
  | "platform"
  | "support"
  | "devices"
  | "lifecycle"
  | "access"
  | "connections"
  | "scheduler"
  | "training";

export interface WorkOption {
  choice: string;
  why: string;
  chosen?: boolean;
}

export interface FlowStep {
  label: string;
  detail: string;
}

export interface WorkProject {
  id: DemoId;
  /** Last part of the page address: /workprojects/<slug>. */
  slug: string;
  category: string;
  shortTitle: string;
  title: string;
  summary: string;
  context: string;
  /** The real situation that made the project necessary. */
  problem: string;
  /** Facts that limited the options. */
  constraints: string[];
  /** What I considered, including what I ruled out and why. */
  options: WorkOption[];
  /** Simplified flow of the real system, shown as a diagram. */
  flow: FlowStep[];
  /** My part, as concrete pieces of work. */
  built: string[];
  outcome: string;
  /** How the work was tested or verified, from merge-request records. */
  checked?: string;
  scenario: string;
  skills: string[];
}

// Copy rules (docs/work-projects.md): claims come from merged merge requests and
// the GitLab audit. No internal URLs, staff data, business counts or private code.
export const workProjects: WorkProject[] = [
  {
    id: "equipment",
    slug: "equipment-handover",
    category: "Workflow automation",
    shortTitle: "Equipment handover",
    title: "A laptop for the first day.",
    summary:
      "The form uses HR records to offer the right laptops. For remote starters, it checks the address so IT can create the shipping label in one click.",
    context: "Refurbed · internal application · 2024–2026",
    problem:
      "A postcode that didn't match its city only showed up when IT tried to buy the shipping label, days after the employee had filled in the form. And when a carrier call timed out, nobody knew whether a label had been bought, so a retry could pay for a second one.",
    constraints: [
      "Shipping labels cost money and can't be quietly undone.",
      "Employees fill in the form once, often before their first day. Mistakes have to be caught while they're still on the page.",
      "Label purchases, invitations and reminders run in background jobs that can crash and restart.",
    ],
    options: [
      {
        choice: "Validate the address when IT creates the label",
        why: "That was the old behaviour. By then the only person who could fix the address had long left the form.",
      },
      {
        choice: "Retry label creation automatically after a timeout",
        why: "A timeout doesn't mean the purchase failed. An automatic retry could buy a duplicate.",
      },
      {
        choice:
          "Check with the carrier in the form, check again on the server, and claim every external action before it runs",
        why: "Address problems surface while the employee can still fix them. An unknown carrier outcome stays on hold until someone reconciles it, so a retry can't repeat the purchase.",
        chosen: true,
      },
    ],
    flow: [
      { label: "Employee form", detail: "HR sets laptop options and delivery" },
      { label: "Server", detail: "Rechecks the address for deliveries" },
      { label: "Helpdesk", detail: "Request queued once" },
      { label: "Shipping label", detail: "One click also handles Swiss customs" },
      { label: "Pickup", detail: "IT groups confirmed labels for collection" },
    ],
    built: [
      "Onboarding and return workflows: equipment forms, packing and address collection, multi-box labels, optional pickups and tracking.",
      "Carrier address validation in the employee form, with suggested corrections and a second check on the server before the helpdesk request is queued.",
      "Once a new joiner submits the form, IT creates the label in one click. For shipments to Switzerland, the app sends the customs declaration through the carrier API in the background.",
      "IT can select several existing labels and book one pickup for the next day during office hours.",
      "Persistent claims and recoverable leases, so tracking records, invitations and label purchases happen once even after a crash.",
      "An email outbox that is safe to retry, plus daily reminders with their own delivery records so nobody gets the same nudge twice.",
    ],
    outcome:
      "Address problems now show up in the form with a suggested correction, not at the label step. Each external action is claimed before it runs, so a retry can't repeat it. An uncertain carrier response waits for reconciliation instead of buying a second label.",
    checked:
      "The merge requests record between 357 and 451 passing unit tests as the app grew, separate database integration tests and checks against the carrier's sandbox. The new address lookup was tested against the carrier API without creating a label.",
    scenario:
      "Choose Mia to ship a laptop to Switzerland. Check the address, submit the form and create the label to see how the app handles customs. Then book a pickup.",
    skills: ["Next.js", "TypeScript", "PostgreSQL", "Carrier API", "Notion API"],
  },
  {
    id: "platform",
    slug: "ai-code-reviewer",
    category: "AI review · developer platform",
    shortTitle: "AI code reviewer",
    title: "The AI reviewer advises. A person decides.",
    summary:
      "A self-hosted Forgejo and Coolify pilot gives colleagues a path from pull request to deployed internal app on existing hardware. Its review step includes an AI reviewer that comments on every pull request. The pilot isn't in broad use yet.",
    context: "Refurbed · internal pilot · 2026",
    problem:
      "Colleagues outside engineering were starting to ship small internal apps. Tests catch broken code, not a missing authorization check. A reviewer that invents findings, comments twice after a restart or obeys instructions hidden in the code it reads does more harm than having none.",
    constraints: [
      "Runs on existing company hardware, next to the Git server.",
      "The model sees the diff and a bounded slice of surrounding code, nothing else.",
      "Webhooks can arrive twice, and the service can restart in the middle of a review.",
    ],
    options: [
      {
        choice: "Let the AI approve or block merges",
        why: "A model is wrong in both directions sometimes. Blocking on it teaches people to ignore it or work around it.",
      },
      {
        choice: "Post whatever the model returns",
        why: "Findings that point at code outside the diff are noise, and noise gets the whole tool ignored.",
      },
      {
        choice:
          "Structured findings, each checked against the diff, posted once as an advisory comment",
        why: "A finding survives only if it points at changed lines. Jobs live in SQLite, so a restart resumes the review instead of repeating it. Merging still needs a person.",
        chosen: true,
      },
    ],
    flow: [
      { label: "Pull request", detail: "Forgejo sends a webhook" },
      { label: "Job queue", detail: "SQLite job per commit; replays ignored" },
      { label: "Model", detail: "Diff in, structured findings out" },
      { label: "Validator", detail: "Drops findings the diff can't support" },
      { label: "Comment", detail: "One advisory review; a person merges" },
    ],
    built: [
      "The review service: webhook receiver, a durable SQLite job queue with restart recovery, and duplicate prevention per commit.",
      "Structured output from the OpenAI Responses API, with every finding validated against the reviewed diff before it is posted.",
      "Bounded source context, so the model sees enough surrounding code without the whole repository.",
      "The pilot itself: Forgejo and Coolify on existing hardware, team access, deployment workflows, webhook reliability, backups and recovery documentation.",
    ],
    outcome:
      "An advisory reviewer that posts one comment per commit, survives restarts without repeating itself and only reports findings the diff supports. Merging still needs a person's approval.",
    checked:
      "A focused evaluation used a deliberately broken tenant-authorization check, hostile instructions hidden in the input and an equivalent, correct refactor. The reviewer caught the defect and reported nothing for the clean refactor. Replay and restart scenarios tested duplicate prevention. These were focused tests, not an accuracy benchmark.",
    scenario:
      "Open a sample pull request whose tests pass but whose tenant check is broken. Then try a hidden instruction, a restart and a replayed webhook.",
    skills: ["Python", "OpenAI Responses API", "SQLite", "Forgejo", "Coolify", "Docker"],
  },
  {
    id: "support",
    slug: "ai-support-drafts",
    category: "AI-assisted support",
    shortTitle: "AI support drafts",
    title: "A useful draft still needs a source.",
    summary:
      "An osTicket extension drafts replies for IT staff from maintained knowledge and from fixes learned in resolved tickets. Staff edit and send every reply.",
    context: "Refurbed · osTicket extension · 2024–2026",
    problem:
      "Many IT tickets repeat. The fix usually sits in an old ticket nobody has time to search. An AI draft can find it, but a fix learned from a ticket that later reopened is a fix that didn't work, and a confident wrong reply costs more than a slow one.",
    constraints: [
      "Replies go to colleagues, so a wrong answer costs trust quickly.",
      "Ticket history is messy. Some resolutions have no usable text at all.",
      "Staff need to see where a draft's advice came from.",
    ],
    options: [
      {
        choice: "Send drafts automatically for common questions",
        why: "Fast, right up to the first confident wrong answer.",
      },
      {
        choice: "Treat every resolved ticket as knowledge",
        why: "Reopened tickets would keep teaching the model fixes that failed.",
      },
      {
        choice:
          "Draft from maintained knowledge and eligible resolved tickets, and show what was used and what was skipped",
        why: "A learned fix stops counting as soon as its ticket changes or reopens. Skipped or failed extraction is listed instead of disappearing silently.",
        chosen: true,
      },
    ],
    flow: [
      { label: "Ticket", detail: "Staff open a new request" },
      { label: "Retrieval", detail: "Knowledge and eligible past fixes" },
      { label: "Validator", detail: "Drops fixes whose ticket changed" },
      { label: "Draft", detail: "Editable reply in the ticket view" },
      { label: "Staff", detail: "Review, edit and send" },
    ],
    built: [
      "The AI reply interface in the ticket view, with an editable draft.",
      "Knowledge editing for maintained articles.",
      "Learning from resolved tickets, with source validation that drops a fix when its ticket changes or reopens.",
      "A visible list of skipped and failed extraction, and a sync that prepares employee context for drafts.",
    ],
    outcome:
      "Drafts draw only on maintained knowledge and eligible resolved tickets. Source validation drops a fix whose ticket changed or reopened, skipped or failed extraction is visible to staff, and nothing is sent without a person.",
    scenario:
      "Compare an unchanged source with a reopened one, look at what extraction skipped, then review and edit a sample reply.",
    skills: ["PHP", "osTicket", "LLM integration", "Python"],
  },
  {
    id: "devices",
    slug: "laptop-provisioning",
    category: "Endpoint automation",
    shortTitle: "Laptop provisioning",
    title: "A new laptop, ready without a USB stick.",
    summary:
      "New Windows laptops boot from the network, sign in with a work account and install their apps and settings through Microsoft Intune. Macs and iPhones come in through Apple Business Manager.",
    context: "Refurbed · Microsoft Intune · 2024–2026",
    problem:
      "Setting up a laptop meant a USB stick with a Windows image. The image went stale, drivers and apps were installed by hand, and no two machines came out quite the same. When an app failed to install, nobody knew why until the employee noticed.",
    constraints: [
      "Company devices only. Setup must never offer a personal or local account.",
      "A two-person IT team, so setup has to finish without someone sitting at the machine.",
      "A failed install has to say why it failed, not only that it did.",
    ],
    options: [
      {
        choice: "Keep the USB image and refresh it more often",
        why: "Still manual, and machines still drift between refreshes.",
      },
      {
        choice: "Install apps by hand after enrollment",
        why: "Slow, easy to get wrong and impossible to repeat exactly.",
      },
      {
        choice:
          "Network boot, Windows Autopilot Device Preparation and packaged apps with detection rules and logging",
        why: "Every laptop installs the current Windows build, joins the directory with a work account and gets the same apps. Each package's detection rule and log show what failed.",
        chosen: true,
      },
    ],
    flow: [
      { label: "Network boot", detail: "PXE loads the current installer" },
      { label: "Setup screen", detail: "Only the work-account sign-in continues" },
      { label: "Device preparation", detail: "Joins its group, installs required apps" },
      { label: "Detection rules", detail: "Each app proves it installed" },
      { label: "Setup scripts", detail: "PowerShell applies settings" },
    ],
    built: [
      "PXE boot that installs current Windows over the network, replacing USB-drive imaging.",
      "Microsoft Intune, set up independently for Windows, macOS and iOS, including Windows Autopilot Device Preparation.",
      "Win32, Store and line-of-business packages with silent install commands, detection and requirement rules, supersedence for updates and logging to trace failures.",
      "PowerShell system and user setup scripts, and Apple Business Manager, set up and rolled out for Macs and iPhones.",
    ],
    outcome:
      "Laptops are set up from the network with a work account and the same apps and settings, without a USB stick. Each app install reports its result through a detection rule and its own log.",
    scenario:
      "Boot a sample laptop from the network, try the personal setup path, then follow an app install failure through to a retry.",
    skills: ["Microsoft Intune", "Windows Autopilot", "PowerShell", "PXE", "Apple Business Manager"],
  },
  {
    id: "lifecycle",
    slug: "employee-lifecycle",
    category: "Identity automation",
    shortTitle: "Employee lifecycle",
    title: "Lifecycle changes are rarely all-or-nothing.",
    summary:
      "When someone joins, returns or leaves, one workflow updates the inventory, starts the equipment return and adjusts directory and mailbox settings.",
    context: "Refurbed · internal automation · 2024–2026",
    problem:
      "One lifecycle event touches HR, inventory, the directory, mailboxes and the equipment app, and any of them can fail. A run looked successful as soon as the request was accepted, so a failed directory step went unnoticed. A group removal usually means someone is leaving, but it also happens before some future starters begin.",
    constraints: [
      "Work email is switched off when someone leaves, so return invitations go to a private address.",
      "Only people with assigned equipment should get a return invitation.",
      "Retrying a run must not redo steps that already worked.",
    ],
    options: [
      {
        choice: "Report the run as done once the request is accepted",
        why: "Hides partial failures until someone complains.",
      },
      {
        choice: "Roll everything back if one step fails",
        why: "Undoes inventory and equipment work that was correct.",
      },
      {
        choice:
          "Each step reports its own result; finished steps are kept and skipped on retry",
        why: "A partial failure stays visible until someone follows it up, and a retry only runs what is left.",
        chosen: true,
      },
    ],
    flow: [
      { label: "Event", detail: "Group change or HR update" },
      { label: "HR check", detail: "Confirms what actually happened" },
      { label: "Inventory", detail: "Record updated, equipment checked" },
      { label: "Equipment app", detail: "Return invitation if needed" },
      { label: "Directory", detail: "Account and mailbox, each with a result" },
    ],
    built: [
      "Onboarding and reactivation runs that keep earlier preparation work.",
      "Equipment-return invitations for leavers with assigned equipment, sent to the private address on file.",
      "A check that tells a confirmed departure from a group removal before a future start date.",
      "Per-step results that surface directory or mailbox operations that did not complete.",
    ],
    outcome:
      "Onboarding and reactivation runs keep earlier preparation work, queue equipment-return invitations only where equipment is assigned and flag directory or mailbox steps that did not complete.",
    scenario:
      "Run a return-from-leave scenario during a directory outage, retry it, then compare a departure with a future start.",
    skills: ["Node.js", "Microsoft Graph", "HiBob API", "Snipe-IT", "Power Automate"],
  },
  {
    id: "access",
    slug: "guest-access",
    category: "Identity & access",
    shortTitle: "Guest access",
    title: "A request is not an access grant.",
    summary:
      "Employees request access to a SharePoint site or folder for an external partner. An approval flow grants it, and the guest gets one email with a link that works.",
    context: "Refurbed · internal application · 2024–2026",
    problem:
      "Guests received a generic invitation whose link took them back to the employee request form. They never reached the folder, so they asked again, and IT received duplicate requests for access that had already been approved.",
    constraints: [
      "Approvals already waiting in the old flow had to keep working.",
      "New guests need a redemption link. Existing guests don't.",
      "No email should go out before the permission actually exists.",
    ],
    options: [
      {
        choice: "Keep the default invitation email",
        why: "That was the link that led back to the form.",
      },
      {
        choice: "Email the guest as soon as the request is approved",
        why: "Approval isn't the grant. The email could arrive before the permission does.",
      },
      {
        choice:
          "Create the guest without an invitation, grant the permission, read it back, then send one access-ready email",
        why: "New guests get the redemption link and the resource link, existing guests get the direct link, and rejections notify the requester. Approvals already in flight keep a compatible path.",
        chosen: true,
      },
    ],
    flow: [
      { label: "Request", detail: "Site, folder and guest" },
      { label: "Approval", detail: "Owner approves or rejects" },
      { label: "Grant", detail: "Guest created, permission added" },
      { label: "Read-back", detail: "Permission confirmed via Graph" },
      { label: "Email", detail: "One access-ready message" },
    ],
    built: [
      "Site discovery and folder-path resolution in the request app.",
      "Guest creation without the default invitation, returning the redemption link to the approval flow.",
      "The approval flow update: grant, read the permission back, then send one access-ready email.",
      "A compatible path for approvals that started before the change, and handling for duplicate invitations.",
    ],
    outcome:
      "Guests get one email after their access is confirmed, with a link that opens the resource instead of the request form.",
    checked:
      "The change shipped with 42 passing tests and a clean production build. The live approval flow was updated and passed the flow checker, and validation sent no guest invitations or test emails.",
    scenario:
      "Submit a partner request, then compare the flow before and after the fix for a new and an existing guest.",
    skills: ["Next.js", "Microsoft Graph", "Entra ID", "Power Automate"],
  },
  {
    id: "connections",
    slug: "oauth-broker",
    category: "Integration engineering",
    shortTitle: "OAuth broker",
    title: "Connect a tool. Keep control of its access.",
    summary:
      "An internal OAuth broker lets employees connect a provider once. Their scripts and automations borrow short-lived access and never hold the long-lived token.",
    context: "Refurbed · internal service · 2025–2026",
    problem:
      "Scripts and automations needed access to tools such as a knowledge workspace. The easy route was a personal token pasted into each script: long-lived, unencrypted and still working after access was revoked or the person had left.",
    constraints: [
      "A leaked refresh token is a standing key to someone's account, so it must be encrypted at rest.",
      "Connections stored before encryption had to move over without breaking.",
      "Revoking access has to stop the scripts that depend on it.",
    ],
    options: [
      {
        choice: "Personal tokens in each script",
        why: "No central revoke, no record of use, and they outlive the person.",
      },
      {
        choice: "Encrypt every stored token in one migration",
        why: "One bad step would break every connection at once.",
      },
      {
        choice:
          "A broker that keeps refresh tokens encrypted with a managed key, hands out short-lived access and migrates in stages",
        why: "Scripts never see the long-lived token. The migration first read both formats, then re-encrypted, then removed plaintext after verifying.",
        chosen: true,
      },
    ],
    flow: [
      { label: "Consent", detail: "Employee connects a provider" },
      { label: "Broker", detail: "Stores the refresh token encrypted" },
      { label: "Script", detail: "Asks with its own identity" },
      { label: "Access token", detail: "Short-lived, never stored by the script" },
      { label: "Revoke", detail: "Token deleted, next request refused" },
    ],
    built: [
      "Encrypted token storage with Cloud KMS.",
      "A staged token migration, with tests for each stage.",
      "Safe rendering of provider responses in the interface.",
      "Deployment on Cloud Run with Cloud SQL and Entra ID sign-in, plus ongoing maintenance.",
    ],
    outcome:
      "Tokens are stored encrypted, provider responses render safely, and the move away from plaintext storage is covered by tests.",
    scenario:
      "Connect a fictional workspace, let a script borrow access, migrate a legacy row, then revoke the connection.",
    skills: ["OAuth 2.0", "TypeScript", "Cloud KMS", "Cloud Run", "PostgreSQL"],
  },
  {
    id: "scheduler",
    slug: "meeting-scheduling",
    category: "Internal applications",
    shortTitle: "Meeting scheduling",
    title: "The meeting and the room belong together.",
    summary:
      "A Teams scheduling app puts directory lookup, Teams meetings, room availability and recurring department invitations into one flow.",
    context: "Refurbed · internal application · 2024–2026",
    problem:
      "Booking a recurring department meeting meant finding people in the directory, creating the Teams meeting and checking rooms separately. A room checked at one time was often booked at the time finally chosen, and anyone who joined the department later never got the series.",
    constraints: [
      "Room availability changes with the chosen time.",
      "A recurring series already has past occurrences that must not change.",
      "Reconciliation runs on a schedule, so running it twice must be harmless.",
    ],
    options: [
      {
        choice: "Check room availability once, when the form opens",
        why: "Wrong as soon as someone changes the time.",
      },
      {
        choice: "Ask organizers to add new joiners by hand",
        why: "Nobody remembers, so new people miss the meetings.",
      },
      {
        choice:
          "Check the room for the selected time, and reconcile department membership into future occurrences",
        why: "Changing the time checks the room again. A scheduled job adds new members to future occurrences only and never adds anyone twice.",
        chosen: true,
      },
    ],
    flow: [
      { label: "Organizer", detail: "Picks people, time and room" },
      { label: "Directory", detail: "Department members via Graph" },
      { label: "Rooms", detail: "Availability for the chosen time" },
      { label: "Teams", detail: "Meeting and recurring invitations" },
      { label: "Reconcile", detail: "New members join future occurrences" },
    ],
    built: [
      "The scheduler and its Microsoft Graph integrations: directory lookup, Teams meetings, rooms and recurring invitations.",
      "Room availability checked for the selected time.",
      "A reconciliation job that adds new department members to future meetings, running under its own background app registration so interactive scheduling and background sync keep separate permissions.",
    ],
    outcome:
      "Directory lookup, Teams meetings, room availability and recurring invitations run in one flow, and a reconciliation step adds new department members to future meetings.",
    scenario:
      "Find a room, change the time to expose a conflict, then add a new department member to a recurring series.",
    skills: ["Next.js", "TypeScript", "Microsoft Graph", "PostgreSQL"],
  },
  {
    id: "training",
    slug: "git-course",
    category: "Training & enablement",
    shortTitle: "Git course",
    title: "Learn the workflow by doing it.",
    summary:
      "An optional online course that helps employees use Git and deploy their own internal apps safely, with guided exercises, short videos, captions, transcripts and knowledge checks.",
    context: "Refurbed · internal learning platform · 2026",
    problem:
      "More colleagues outside engineering were building small internal apps. Writing the code was no longer the hard part. Recovering from a Git mistake and getting a change reviewed and deployed safely was.",
    constraints: [
      "Optional and self-paced, so every module has to earn the next click.",
      "Learners aren't developers. Explanations have to be plain.",
      "The course runs on a learning platform shared with other courses.",
    ],
    options: [
      {
        choice: "Slides with a quiz at the end",
        why: "People click through and still can't undo a mistake.",
      },
      {
        choice:
          "Short practical exercises that explain why each wrong answer is wrong, with videos and transcripts",
        why: "Each step teaches the next useful action. Browser tests walk the learner path, and configuration validation catches a broken course setup.",
        chosen: true,
      },
    ],
    flow: [
      { label: "Video", detail: "Short lesson with captions" },
      { label: "Exercise", detail: "Pick the next Git action" },
      { label: "Feedback", detail: "Why it's right or wrong" },
      { label: "Check", detail: "Knowledge check to move on" },
      { label: "Practice", detail: "Review and deploy a change" },
    ],
    built: [
      "The Git learning path and its practical exercises.",
      "Course videos with voiceovers, captions and transcripts.",
      "Visual practice aids for branches, commits and reviews.",
      "Configuration validation and Playwright tests of the learner path, deployed on Cloud Run with Entra ID sign-in.",
    ],
    outcome:
      "Browser tests check the learner path through the exercises, and configuration validation checks each course setup. The platform is shared work; the Git course is mine.",
    scenario:
      "Work through a short original Git exercise, including recovering from an edit to the wrong file.",
    skills: ["Vue", "TypeScript", "Playwright", "Cloud Run", "Learning design"],
  },
];

export const workHref = (project: WorkProject) =>
  `/workprojects/${project.slug}`;

export const furtherProjects = [
  {
    id: "townhall",
    category: "Internal applications",
    title: "Monthly townhall app",
    description:
      "Runs the monthly company townhall: schedules and recurring invitations, presenter reminders, slide collection, Q&A and recording publication.",
    contribution:
      "A Next.js app and a separate worker service on Cloud Run, with Microsoft Graph, Teams, SharePoint, Notion and chat integrations. My largest project by commits.",
    skills: "Next.js · Prisma · Cloud Run · Microsoft Graph · Scheduled jobs",
  },
  {
    id: "backup",
    category: "Platform tooling",
    title: "Workspace backup & restore",
    description:
      "Incremental workspace backups with version history and a restore-by-URL interface.",
    contribution:
      "Restore tooling, the local recovery UI, backup scheduling and an operations runbook.",
    skills: "Python · Notion API · Recovery tooling",
  },
  {
    id: "inventory",
    category: "Identity & devices",
    title: "Laptop inventory audit",
    description:
      "Reconcile inventory and device-management signals to find stale or mismatched records.",
    contribution:
      "Finding rules, stale-record cleanup proposals and an approval step before messages or changes.",
    skills: "TypeScript · Snipe-IT · Intune · Slack",
  },
  {
    id: "app-deployment",
    category: "Platform tooling",
    title: "Application deployment tooling",
    description:
      "Configuration-driven deployment for Windows applications, macOS packages, setup scripts and remediations.",
    contribution:
      "Verified macOS package uploads, platform-compatible assignments, persistent upload state and shared deployment tooling.",
    skills: "Node.js · Intune · PowerShell · GitLab CI",
  },
  {
    id: "group-sync",
    category: "Identity & devices",
    title: "Directory group reconciliation",
    description:
      "Keep a directory group aligned with an approved list in a workspace database.",
    contribution:
      "Dry-run planning, membership validation, limits on removals and read-back verification.",
    skills: "Python · Notion API · Microsoft Graph",
  },
  {
    id: "provisioning",
    category: "Identity & devices",
    title: "Storage account provisioning",
    description:
      "Synchronize approved directory identities with network storage accounts and groups.",
    contribution:
      "Identity synchronization scripts, configuration guidance and credential-handoff integration.",
    skills: "Python · Entra ID · Synology",
  },
  {
    id: "handoff",
    category: "Identity & devices",
    title: "Time-limited credential handoff",
    description:
      "Give one employee temporary access to a credential, with an expiry and cleanup workflow.",
    contribution:
      "Integration for handing storage credentials to the intended employee through the sharing service.",
    skills: "1Password · Service integrations",
  },
  {
    id: "analytics",
    category: "Internal applications",
    title: "AI-tool usage reporting",
    description:
      "Bring usage information from several providers into scheduled reports with clearly different metric types.",
    contribution:
      "Provider connectors, reporting integration and repeatable imports that preserve other tools' history, deployed as scheduled Cloud Run jobs with Terraform.",
    skills: "Python · Provider APIs · Cloud Run Jobs · Terraform",
  },
];
