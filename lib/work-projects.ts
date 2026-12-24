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
  slug: string;
  category: string;
  shortTitle: string;
  title: string;
  summary: string;
  context: string;
  problem: string;
  constraints: string[];
  options: WorkOption[];
  flow: FlowStep[];
  built: string[];
  outcome: string;
  scenario: string;
  skills: string[];
}

export const workProjects: WorkProject[] = [
  {
    id: "equipment",
    slug: "equipment-handover",
    category: "Workflow automation",
    shortTitle: "Equipment handover",
    title: "A laptop for the first day.",
    summary:
      "Choose a laptop for a new starter. Try office pickup or a delivery with address checks, a shipping label and a pickup.",
    context: "Interactive demo · Fictional scenario",
    problem:
      "Two colleagues start on Monday. One will collect a laptop in person. The other needs a complete desk setup shipped abroad. How much does each person have to fill in?",
    constraints: [
      "Office pickup needs no home address.",
      "A delivery needs a valid address before anyone prints a label.",
      "A delayed response from the carrier can leave a shipment in doubt.",
    ],
    options: [
      {
        choice: "Ask everyone for a shipping address",
        why: "Someone collecting a laptop would have to give a home address for no reason.",
      },
      {
        choice: "Adapt the form to the starter",
        why: "A remote starter can add a monitor and check an address. An office starter gets collection instructions.",
        chosen: true,
      },
    ],
    flow: [
      { label: "Profile", detail: "Choose a fictional starter" },
      { label: "Equipment", detail: "Pick a laptop and keyboard layout" },
      { label: "Delivery", detail: "Check the address if needed" },
      { label: "Label", detail: "Include customs data for Switzerland" },
      { label: "Pickup", detail: "Group the ready parcels" },
    ],
    built: [
      "Four profiles with different laptop options and an explanation for each choice.",
      "A postcode check that suggests a correction while the form is open.",
      "One-click sample labels and a shared pickup for several parcels.",
    ],
    outcome:
      "Try a delayed label response. You can check whether the label exists before trying again, so the same parcel only gets one label.",
    scenario:
      "Choose Mia for a Swiss delivery. Check the address, submit the form and create a label. Look for the customs confirmation, then book a pickup.",
    skills: ["Conditional forms", "Address validation", "Shipping automation"],
  },
  {
    id: "platform",
    slug: "ai-code-reviewer",
    category: "AI review · developer platform",
    shortTitle: "AI code reviewer",
    title: "Would you merge this change?",
    summary:
      "Read a sample code change alongside a simulated AI review. Decide which comments the code supports and whether to approve the change.",
    context: "Interactive demo · Fictional scenario",
    problem:
      "A developer simplifies a query in a fictional invoicing app. The tests pass. Can the reviewer tell whether the change still limits results to the right customer?",
    constraints: [
      "A useful comment points to a line that changed.",
      "A repeat notification should not create a second review.",
      "A person has the final say.",
    ],
    options: [
      {
        choice: "Show every suggestion",
        why: "An unrelated warning can distract the reader from the line that matters.",
      },
      {
        choice: "Check the evidence first",
        why: "The demo explains why it keeps or drops each comment. You can still inspect the change yourself.",
        chosen: true,
      },
    ],
    flow: [
      { label: "Change", detail: "Pick a sample pull request" },
      { label: "Review", detail: "Read the proposed comments" },
      { label: "Evidence", detail: "Check the lines they cite" },
      { label: "Feedback", detail: "Keep supported findings" },
      { label: "Decision", detail: "Approve or leave the change open" },
    ],
    built: [
      "Two versions of the same invoice query.",
      "A review panel that compares each comment with the changed lines.",
      "A replay control for testing what happens when the same event arrives twice.",
    ],
    outcome:
      "The two edits look similar. Only one preserves the customer filter. Compare their reviews before you decide.",
    scenario:
      "Open the first sample, inspect the highlighted change and replay the notification. Reset the demo to try the clean version.",
    skills: ["Code review", "Automated checks", "Human approval"],
  },
  {
    id: "support",
    slug: "ai-support-drafts",
    category: "AI-assisted support",
    shortTitle: "AI support drafts",
    title: "A helpful reply needs a source.",
    summary:
      "Draft a reply to a headset question. Change the sample help article and see how the answer changes.",
    context: "Interactive demo · Fictional scenario",
    problem:
      "Alex has a headset connected but gets no sound in a meeting. Should the reply suggest a fix or ask for more information?",
    constraints: [
      "A draft needs a current source for any specific fix.",
      "Editing the answer should clear the previous approval.",
    ],
    options: [
      {
        choice: "Always suggest the likeliest fix",
        why: "A confident guess can send Alex through unnecessary troubleshooting.",
      },
      {
        choice: "Use a current article or ask a question",
        why: "When the article is under review, the draft asks Alex to check a setting first.",
        chosen: true,
      },
    ],
    flow: [
      { label: "Question", detail: "Read the headset report" },
      { label: "Source", detail: "Check the help article" },
      { label: "Draft", detail: "Suggest a fix or ask a question" },
      { label: "Edit", detail: "Adjust the wording" },
      { label: "Review", detail: "Accept the draft locally" },
    ],
    built: [
      "A fictional help request and a sample audio guide.",
      "Two prepared replies that depend on the state of the guide.",
      "An editable draft with a separate review step.",
    ],
    outcome:
      "Change the guide after generating a draft. The editor clears the outdated reply and lets you prepare a new one. Nothing gets sent.",
    scenario:
      "Generate a reply, then mark the guide as under review. Generate another reply and compare the advice.",
    skills: ["Support automation", "Source checks", "Draft review"],
  },
  {
    id: "devices",
    slug: "laptop-provisioning",
    category: "Endpoint automation",
    shortTitle: "Laptop provisioning",
    title: "Which app needs another try?",
    summary:
      "Set up a sample laptop, check which apps installed and retry the one that failed.",
    context: "Interactive demo · Fictional scenario",
    problem:
      "A new laptop needs four apps. Three install successfully. Can the person setting it up finish without starting over?",
    constraints: [
      "Setup needs a work account.",
      "Each app reports its own result.",
      "The final step waits for all four apps.",
    ],
    options: [
      {
        choice: "Restart setup after one error",
        why: "That repeats successful installations and makes the original error harder to find.",
      },
      {
        choice: "Keep each installation result",
        why: "The log names the app that needs attention. A retry leaves the other three alone.",
        chosen: true,
      },
    ],
    flow: [
      { label: "Start", detail: "Boot the demo laptop" },
      { label: "Account", detail: "Choose a sign-in option" },
      { label: "Apps", detail: "Install the required set" },
      { label: "Check", detail: "Inspect each result" },
      { label: "Finish", detail: "Retry a failed app and finish" },
    ],
    built: [
      "A simulated sign-in with two account choices.",
      "An installation checklist and a sample error log.",
      "A retry button that targets the failed installation.",
    ],
    outcome:
      "After the retry, all four results show the apps are ready. You can now finish setup.",
    scenario:
      "Try the personal account first, then switch to the work account. Simulate an installation failure and inspect the log.",
    skills: ["Device setup", "App installation", "Error recovery"],
  },
  {
    id: "lifecycle",
    slug: "employee-lifecycle",
    category: "Identity automation",
    shortTitle: "Employee lifecycle",
    title: "Pick up where setup stopped.",
    summary:
      "Run a fictional employee checklist. Pause one task, retry it and see which work stays complete.",
    context: "Interactive demo · Fictional scenario",
    problem:
      "Alex is joining a studio. The desk is ready, but the welcome session still needs a booking. What should the coordinator see?",
    constraints: [
      "A single status can hide an unfinished task.",
      "Repeating a task should not create a second booking.",
    ],
    options: [
      {
        choice: "Give the whole checklist one status",
        why: "The coordinator would have to open every task to find the problem.",
      },
      {
        choice: "Show a result for each task",
        why: "A missing appointment stays visible, and the next attempt skips everything already complete.",
        chosen: true,
      },
    ],
    flow: [
      { label: "Event", detail: "Choose a sample staff change" },
      { label: "Plan", detail: "Check the start date" },
      { label: "Desk", detail: "Update the desk assignment" },
      { label: "Kit", detail: "Prepare or collect equipment" },
      { label: "Calendar", detail: "Confirm the appointment" },
    ],
    built: [
      "Examples for a new starter, a departure and a postponed start.",
      "A checklist that adapts to whether Alex has equipment.",
      "A simulated calendar outage and a retry that preserves finished tasks.",
    ],
    outcome:
      "When the calendar comes back, the retry confirms the appointment without repeating the desk or equipment tasks.",
    scenario:
      "Run the checklist with the calendar offline. Retry it, then change the event to see which tasks apply.",
    skills: ["Onboarding", "Task tracking", "Retry logic"],
  },
  {
    id: "access",
    slug: "guest-access",
    category: "Identity & access",
    shortTitle: "Guest access",
    title: "A shared folder for a partner.",
    summary:
      "Choose a folder and the access a partner needs. Play both sides of the approval and preview the result.",
    context: "Interactive demo · Fictional scenario",
    problem:
      "Jamie needs to review a design. The folder owner decides whether Jamie can read the files or edit them.",
    constraints: [
      "A request gives the guest no access on its own.",
      "The message must name the folder and the permission the owner approved.",
    ],
    options: [
      {
        choice: "Invite the guest immediately",
        why: "The partner could receive a link before the owner has decided.",
      },
      {
        choice: "Wait for approval",
        why: "The guest receives instructions only when the folder is ready. A declined request stays with the requester.",
        chosen: true,
      },
    ],
    flow: [
      { label: "Partner", detail: "Choose the guest type" },
      { label: "Folder", detail: "Pick the shared resource" },
      { label: "Permission", detail: "Request read or edit access" },
      { label: "Decision", detail: "Approve or reject" },
      { label: "Preview", detail: "Open the sample folder link" },
    ],
    built: [
      "A sample folder picker with read and edit options.",
      "Separate views of a pending, approved or declined request.",
      "An invitation preview for first-time and returning guests.",
    ],
    outcome:
      "Follow an approved link to check its destination. Reset the demo and decline the request to compare what each person sees.",
    scenario:
      "Request read access for Jamie and approve it. Follow the link, then reset and try a different permission.",
    skills: ["Access requests", "Approval flows", "Email previews"],
  },
  {
    id: "connections",
    slug: "oauth-broker",
    category: "Integration engineering",
    shortTitle: "OAuth broker",
    title: "Give a script temporary access.",
    summary:
      "Connect a fictional workspace, run a sync and revoke the connection. See what the script can read at each step.",
    context: "Interactive demo · Fictional scenario",
    problem:
      "A reading list needs the titles of three pages. How can its owner stop future updates from one place?",
    constraints: [
      "The script only needs permission to read selected pages.",
      "A revoked connection must block the next access request.",
    ],
    options: [
      {
        choice: "Give the script full workspace access",
        why: "Updating a reading list never requires permission to change a page.",
      },
      {
        choice: "Limit access to the task",
        why: "The script can request a short-lived pass to read the selected titles. The owner can revoke the connection.",
        chosen: true,
      },
    ],
    flow: [
      { label: "Consent", detail: "Select a sample workspace" },
      { label: "Scope", detail: "Allow selected pages only" },
      { label: "Request", detail: "Ask for temporary access" },
      { label: "Sync", detail: "Read three page titles" },
      { label: "Revoke", detail: "Block the next request" },
    ],
    built: [
      "A simulated consent screen that shows what the script can read.",
      "A sample sync with three fictional documents.",
      "A way to test a new request after revocation.",
    ],
    outcome:
      "Revoking clears the sample results. Even a direct request from the script now fails. No real credentials are involved.",
    scenario:
      "Connect the workspace and run the sync. Revoke the connection, then let the script ask again.",
    skills: ["OAuth 2.0", "API integration", "Permissions"],
  },
  {
    id: "scheduler",
    slug: "meeting-scheduling",
    category: "Internal applications",
    shortTitle: "Meeting scheduling",
    title: "A meeting that fits the room.",
    summary:
      "Find a free room and schedule a recurring meeting. Add a teammate and check which dates they get.",
    context: "Interactive demo · Fictional scenario",
    problem:
      "The design team meets weekly. A room that works at ten might be busy at eleven, and Sam joins halfway through the series.",
    constraints: [
      "Room availability depends on the selected time.",
      "A new teammate only needs future dates.",
    ],
    options: [
      {
        choice: "Copy the original guest list each week",
        why: "A new teammate would have to ask for a separate invitation.",
      },
      {
        choice: "Compare the team with future dates",
        why: "Only missing guests get added. Past meetings keep their original attendees.",
        chosen: true,
      },
    ],
    flow: [
      { label: "Team", detail: "Pick the meeting group" },
      { label: "Time", detail: "Check the room grid" },
      { label: "Room", detail: "Choose a free slot" },
      { label: "Series", detail: "Prepare recurring invitations" },
      { label: "Update", detail: "Add Sam to future dates" },
    ],
    built: [
      "A room grid that reacts to the selected time.",
      "A conflict check before a booking goes ahead.",
      "A recurring calendar with past and upcoming meetings.",
    ],
    outcome:
      "Add Sam and run the update twice. The second pass has nothing to change.",
    scenario:
      "Pick a free room, change the time and check for a conflict. Prepare the series and add Sam.",
    skills: ["Calendar automation", "Room booking", "Recurring events"],
  },
  {
    id: "training",
    slug: "git-course",
    category: "Training & enablement",
    shortTitle: "Git course",
    title: "Keep the edit you meant to make.",
    summary:
      "Practice Git in a short browser exercise. Undo one accidental change while keeping the work you want.",
    context: "Interactive demo · Fictional scenario",
    problem:
      "You edited two files and only one change belongs in your next commit. Which command undoes the mistake without losing the good edit?",
    constraints: [
      "The exercise should explain the effect of each choice.",
      "No command should touch your files.",
    ],
    options: [
      {
        choice: "Show the correct command immediately",
        why: "That gives away the answer before you can think through what it changes.",
      },
      {
        choice: "Explain each choice as you try it",
        why: "You can see why a command is too broad and try again without losing any work.",
        chosen: true,
      },
    ],
    flow: [
      { label: "Inspect", detail: "Read the sample status" },
      { label: "Restore", detail: "Undo one unwanted edit" },
      { label: "Branch", detail: "Start a separate change" },
      { label: "Review", detail: "Explain what you checked" },
      { label: "Feedback", detail: "Read why each answer works" },
    ],
    built: [
      "A fictional working tree with two edited files.",
      "Multiple-choice exercises with feedback for each answer.",
      "Step-by-step practice with branches and review notes.",
    ],
    outcome:
      "By the end you have chosen how to keep the intended edit and explain it to a reviewer. Everything runs in the browser.",
    scenario:
      "Read the sample Git output and choose a command. Try a wrong answer to see what it would do.",
    skills: ["Git", "Developer training", "Interactive exercises"],
  },
];

export const workHref = (project: WorkProject) =>
  `/workprojects/${project.slug}`;

export const furtherProjects = [
  {
    id: "townhall",
    category: "Internal applications",
    title: "Event planning",
    description: "Speakers need one place to prepare for a company meeting.",
    contribution:
      "I built an event planner for collecting slides, reminding speakers and sharing recordings.",
    skills: "Web applications · Scheduling",
  },
  {
    id: "backup",
    category: "Platform tooling",
    title: "Document recovery",
    description: "Pick an earlier version of a document and bring it back.",
    contribution:
      "I built an interface for browsing saved versions and restoring the one you need.",
    skills: "Version history · Recovery",
  },
  {
    id: "inventory",
    category: "Identity & devices",
    title: "Laptop inventory",
    description: "Two records for the same laptop can disagree.",
    contribution:
      "I compared device records and flagged mismatches for a person to review.",
    skills: "Data matching · Reporting",
  },
  {
    id: "app-deployment",
    category: "Platform tooling",
    title: "Application packaging",
    description:
      "Prepare desktop apps for installation on different operating systems.",
    contribution:
      "I automated parts of packaging and installing Windows and macOS apps.",
    skills: "Scripting · Desktop automation",
  },
  {
    id: "group-sync",
    category: "Identity & devices",
    title: "Group membership review",
    description:
      "An administrator needs to see who would join or leave a group before making changes.",
    contribution: "I built a preview that lists proposed changes for review.",
    skills: "Access management · Change previews",
  },
  {
    id: "provisioning",
    category: "Identity & devices",
    title: "Account setup",
    description: "New teammates need access to shared resources.",
    contribution: "I automated account setup for shared resources.",
    skills: "Account administration · Automation",
  },
  {
    id: "handoff",
    category: "Identity & devices",
    title: "Temporary access",
    description: "Sometimes one person needs access for a short task.",
    contribution:
      "I built a way to share temporary access with a single recipient.",
    skills: "Permissions · Expiry",
  },
  {
    id: "analytics",
    category: "Internal applications",
    title: "Usage reports",
    description: "Different tools measure usage in different units.",
    contribution:
      "I built scheduled reports that keep each measure separate so readers can compare like with like.",
    skills: "Reporting · Data integration",
  },
];
