import { workPreview } from "@/components/WorkPreview";
export const alt =
  "Thomas Scheiber's interactive software demos, from laptop ordering to meeting scheduling";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return workPreview("Nine interactive demos", "Workflows you can try.", [
    { label: "Laptop ordering", detail: "Choose a kit and book a pickup" },
    { label: "Code review", detail: "Check a suggestion against the code" },
    { label: "Support drafts", detail: "Edit a reply before accepting it" },
    { label: "Guest access", detail: "Approve a shared folder request" },
    { label: "Meeting scheduling", detail: "Find a free room for the team" },
  ]);
}
