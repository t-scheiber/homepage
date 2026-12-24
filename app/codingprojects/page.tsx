import type { Metadata } from "next";
import PortfolioPage from "@/components/PortfolioPage";
import CodingProjectsList from "@/components/CodingProjectsList";

const title = "Coding projects | Thomas Scheiber";
const description =
  "How I built a hotel video editor, connected AI video agents to TryPost and automated picture book production. Also see PostCanoe, Wohnly and my client sites.";

export const metadata: Metadata = {
  alternates: { canonical: "/codingprojects" },
  title: "Coding projects",
  description,
  openGraph: { url: "/codingprojects", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function CodingProjectsPage() {
  return (
    <PortfolioPage
      panel={false}
      title="Apps and publishing tools"
      eyebrow="Coding projects · freelance & personal"
      description="I build tools for the parts of a job people repeat, like timing subtitles or checking every illustration in a book. Here's how they work, with links to the projects I can share."
    >
      <CodingProjectsList />
    </PortfolioPage>
  );
}
