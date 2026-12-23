import { Metadata } from "next";
import PortfolioPage from "@/components/PortfolioPage";
import CodingProjectsList from "@/components/CodingProjectsList";

export const metadata: Metadata = {
  alternates: { canonical: "/codingprojects" },
  title: "Coding projects",
  description:
    "Thomas Scheiber's freelance and personal builds: the Wohnly household app, the EuropeTalks member platform, a holiday-rental guest documents app, an AI video tool and smaller apps, with code and live links.",
  openGraph: {
    url: "/codingprojects",
    title: "Coding projects | Thomas Scheiber",
    description:
      "The Wohnly household app, the EuropeTalks member platform, a guest documents app, an AI video tool and smaller apps, with code and live links.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Coding projects | Thomas Scheiber",
    description:
      "The Wohnly household app, the EuropeTalks member platform, a guest documents app, an AI video tool and smaller apps, with code and live links.",
  },
};

export default function CodingProjectsPage() {
  return (
    <PortfolioPage panel={false} title="Client platforms, and tools I built for myself." eyebrow="Coding projects · freelance & personal" description="Each project links to its code, and to a live version where one exists. Course work and early experiments are at the end.">
      <CodingProjectsList />
    </PortfolioPage>
  );
}
