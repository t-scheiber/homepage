import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { workHref, workProjects } from "@/lib/work-projects";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/workprojects",
    ...workProjects.map(workHref),
    "/codingprojects",
    "/otherprojects",
    "/certifications",
  ].map((path) => ({ url: `${SITE_URL}${path || "/"}` }));
}
