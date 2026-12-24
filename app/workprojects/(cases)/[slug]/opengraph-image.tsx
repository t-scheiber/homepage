import { workPreview } from "@/components/WorkPreview";
import { workProjects } from "@/lib/work-projects";

export const alt = "Interactive demo by Thomas Scheiber";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamicParams = false;
export const generateStaticParams = () =>
  workProjects.map(({ slug }) => ({ slug }));

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const index = workProjects.findIndex((project) => project.slug === slug);
  const project = workProjects[index];
  return workPreview(
    `Demo ${index + 1} of ${workProjects.length} · ${project.shortTitle}`,
    project.title,
    project.flow,
  );
}
