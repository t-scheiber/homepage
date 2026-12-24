"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ArrowIcon from "@/components/ArrowIcon";
import { recentProjects } from "@/lib/recent-projects";
import { websites } from "@/lib/projects";

type Project = {
  title: string;
  description: string;
  tech: string;
  href: string;
  image?: string;
  icon?: string;
};

const groups: { name: string; link: string; href: string; items: Project[] }[] =
  [
    {
      name: "Recent",
      link: "All coding projects",
      href: "/codingprojects",
      items: recentProjects.map(({ id, title, description, tech, icon }) => ({
        title,
        description,
        tech,
        icon,
        href: `/codingprojects#${id}`,
      })),
    },
    {
      name: "Work",
      link: "All work demos",
      href: "/workprojects",
      items: [
        {
          title: "AI code reviewer",
          description:
            "Checks each finding against the code that changed and skips duplicate comments.",
          tech: "Python, OpenAI, SQLite",
          href: "/workprojects/ai-code-reviewer",
          icon: "M7 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm0 20a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM4 9v14m24 3a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm-3-3v-4a5 5 0 0 0-5-5h-8m4-4-4 4 4 4m5-12 3 3 6-7",
        },
        {
          title: "AI support drafts",
          description:
            "Drafts replies for staff to review. When a ticket reopens, its fix drops out of future drafts.",
          tech: "PHP, osTicket, Python",
          href: "/workprojects/ai-support-drafts",
          icon: "M5 4h22a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H13l-8 6v-6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM9 11h14m-14 5h8",
        },
        {
          title: "Laptop provisioning",
          description:
            "Sets up Windows over the network and records which apps failed to install and why.",
          tech: "Intune, PowerShell",
          href: "/workprojects/laptop-provisioning",
          icon: "M5 22V6h22v16M1 22h30l-3 5H4ZM12 14l3 3 6-7",
        },
      ],
    },
    {
      name: "Apps",
      link: "All coding projects",
      href: "/codingprojects",
      items: [
        {
          title: "Wohnly",
          description:
            "A shared place for household expenses, shopping lists, chores and calendars.",
          tech: "React Native, Tauri",
          href: "/codingprojects#wohnly",
          image: "/files/projects/wohnly.webp",
        },
        {
          title: "AI video generation",
          description:
            "Choose a video model and see what a clip will cost before you generate it.",
          tech: "Next.js, TypeScript",
          href: "/codingprojects#ai-video",
          image: "/files/projects/ai-video.webp",
        },
        {
          title: "Gesture recognition",
          description:
            "Play rock, paper, scissors with a webcam. The browser recognises your hand gestures.",
          tech: "TensorFlow.js",
          href: "/codingprojects#rock-paper-scissors",
          icon: "M3 11V4h7m12 0h7v7m0 10v7h-7m-12 0H3v-7m20-5a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-9 0h4m-2-2v4",
        },
      ],
    },
    {
      name: "Websites",
      link: "All websites",
      href: "/otherprojects",
      items: websites.slice(0, 3).map((site) => ({
        title: site.name,
        description: site.what,
        tech: site.platform,
        image: site.image,
        href: site.href,
      })),
    },
  ];

export default function HomeProjects() {
  const [selected, setSelected] = useState(0);
  const group = groups[selected];

  return (
    <section className="home-projects" aria-labelledby="home-projects-title">
      <div className="home-projects-header">
        <h2 id="home-projects-title">Selected projects</h2>
        <fieldset className="project-switch">
          <legend className="sr-only">Project category</legend>
          <span
            aria-hidden="true"
            style={{ transform: `translateX(${selected * 100}%)` }}
          />
          {groups.map(({ name }, index) => (
            <label key={name}>
              <input
                type="radio"
                className="sr-only"
                name="project-category"
                value={name}
                checked={selected === index}
                onChange={() => setSelected(index)}
              />
              {name}
            </label>
          ))}
        </fieldset>
      </div>
      <ul
        className="home-project-list"
        key={group.name}
        aria-label={group.name}
      >
        {group.items.map(({ title, description, tech, href, icon, image }) => {
          const external = href.startsWith("https://");
          return (
            <li key={href}>
              <Link
                href={href}
                className="home-project-link"
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
              >
                <span className="home-project-visual" aria-hidden="true">
                  {image ? (
                    <Image src={image} alt="" width={144} height={72} />
                  ) : (
                    <svg
                      width="32"
                      height="32"
                      viewBox="0 0 32 32"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d={icon} />
                    </svg>
                  )}
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
                <span className="home-project-tech">{tech}</span>
                {external && (
                  <span className="sr-only">Opens in a new tab</span>
                )}
                <ArrowIcon external={external} />
              </Link>
            </li>
          );
        })}
      </ul>
      <Link className="home-projects-more" href={group.href}>
        {group.link} <ArrowIcon />
      </Link>
    </section>
  );
}
