import type { ComponentType } from "react";
import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import ArrowIcon from "@/components/ArrowIcon";
import CaseStudy from "@/components/CaseStudy";
import { SITE_URL, SOCIAL_LINKS } from "@/lib/constants";
import { workHref, workProjects, type DemoId } from "@/lib/work-projects";

type Props = { params: Promise<{ slug: string }> };

const demos: Record<DemoId, ComponentType> = {
  equipment: dynamic(() => import("@/components/work-demos/EquipmentDemo")),
  platform: dynamic(() => import("@/components/work-demos/PlatformDemo")),
  support: dynamic(() => import("@/components/work-demos/SupportDemo")),
  devices: dynamic(() => import("@/components/work-demos/DevicesDemo")),
  lifecycle: dynamic(() => import("@/components/work-demos/LifecycleDemo")),
  access: dynamic(() => import("@/components/work-demos/AccessDemo")),
  connections: dynamic(() => import("@/components/work-demos/ConnectionsDemo")),
  scheduler: dynamic(() => import("@/components/work-demos/SchedulerDemo")),
  training: dynamic(() => import("@/components/work-demos/TrainingDemo")),
};

export const dynamicParams = false;
export const generateStaticParams = () =>
  workProjects.map(({ slug }) => ({ slug }));

async function getProject(params: Props["params"]) {
  const { slug } = await params;
  return workProjects.find((project) => project.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject(params);
  const title = `${project.shortTitle}, a case study`;
  const url = workHref(project);
  return {
    title,
    description: project.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: project.title,
      description: project.summary,
      url,
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.summary,
    },
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const project = await getProject(params);
  const Demo = demos[project.id];
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Work projects",
        item: `${SITE_URL}/workprojects`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: project.shortTitle,
        item: `${SITE_URL}${workHref(project)}`,
      },
    ],
  };
  const mail = `mailto:${SOCIAL_LINKS.email}?subject=${encodeURIComponent(project.shortTitle)}`;
  return (
    <>
      <CaseStudy project={project}>
        <Demo />
      </CaseStudy>
      <footer className="work-page-footer">
        <p>
          A simplified reconstruction with fictional data. It explains the
          workflow without exposing the employer&apos;s systems, code or
          information.
        </p>
        <a href={mail}>
          Ask me about this project <ArrowIcon external />
        </a>
      </footer>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbs).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
