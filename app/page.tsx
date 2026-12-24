import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import ArrowIcon from "@/components/ArrowIcon";
import CvButton from "@/components/CvButton";
import HomeTrace from "@/components/HomeTrace";
import HomeProjects from "@/components/HomeProjects";
import Experience from "@/components/Experience";
import { SOCIAL_LINKS } from "@/lib/constants";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const socialGroups = [
  {
    label: "Work",
    links: [
      { title: "LinkedIn", href: SOCIAL_LINKS.linkedin },
      { title: "GitHub", href: SOCIAL_LINKS.github },
    ],
  },
  {
    label: "Photography",
    links: [
      { title: "Instagram", href: SOCIAL_LINKS.instagram },
      { title: "Facebook", href: SOCIAL_LINKS.facebook },
    ],
  },
];

function Portrait() {
  return (
    <div className="home-portrait">
      <svg
        className="home-contours"
        viewBox="0 0 540 400"
        fill="none"
        aria-hidden="true"
      >
        {Array.from({ length: 14 }, (_, i) => (
          <path
            key={i}
            pathLength="1"
            transform={`translate(270 200) rotate(${i * 3}) scale(${0.74 + i * 0.045})`}
            d="M-166 15C-159-38-204-65-139-112S-63-121-11-148 37-180 88-144 111-100 143-74 204-22 170 27 162 95 120 110 69 168 17 158-28 138-78 147-131 117-139 80-175 64-166 15Z"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <div className="home-portrait-print">
        <Image
          src="/files/portrait.jpg"
          alt="A double exposure of Thomas Scheiber in profile and snow-covered mountains."
          width={1200}
          height={1200}
          sizes="(max-width: 600px) 96px, (max-width: 900px) 200px, 288px"
          preload
        />
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main id="main-content" className="home-page">
      <header className="home-intro">
        <div className="home-intro-copy">
          <p className="home-location">
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="2.7" />
            </svg>
            Vienna, Austria
          </p>
          <h1>Thomas Scheiber</h1>
          <p className="home-lede">
            I build custom software and automate repetitive work. My projects
            include a laptop ordering tool for new hires and a hotel app that
            turns phone footage into Reels.
          </p>
          <div className="home-actions">
            <Link className="home-primary-action" href="/codingprojects">
              Explore my projects <ArrowIcon />
            </Link>
            <CvButton />
          </div>
          <span id="cv-description" className="sr-only">
            Two pages covering experience, selected projects, education and
            certificates.
          </span>
        </div>
        <Portrait />
      </header>

      <HomeTrace />
      <HomeProjects />
      <Experience />

      <section className="home-about" aria-labelledby="home-about-title">
        <h2 id="home-about-title">About me</h2>
        <div>
          <p>
            I&apos;m a freelance engineer on the founding team at{" "}
            <a href="https://flottenfuchs.at/">Flottenfuchs</a>, where I work on
            AI automation for fleet management.
          </p>
          <p>
            On <time dateTime="2027-01-07">7 January 2027</time>, I&apos;m
            joining{" "}
            <a href="https://www.aufzug-heiszenberger.at/">
              Heißenberger Aufzüge
            </a>{" "}
            full-time as an IT integration and automation specialist.
          </p>
          <p>
            I grew up in Saalfelden am Steinernen Meer. These days I live in
            Vienna, where I study software engineering at TU Wien. I built my
            first paid website in 2018 and have freelanced since 2023.
          </p>
          <p>
            Outside work, I enjoy photography, ski touring and mountain biking.
          </p>
          <Link href="/certifications">
            Degrees &amp; certifications <ArrowIcon />
          </Link>
        </div>
      </section>

      <section className="home-contact" aria-labelledby="home-contact-title">
        <div>
          <h2 id="home-contact-title">Get in touch</h2>
          <a className="home-email" href={`mailto:${SOCIAL_LINKS.email}`}>
            <span>{SOCIAL_LINKS.email}</span> <ArrowIcon external />
          </a>
          {SOCIAL_LINKS.phone && (
            <a className="home-phone" href={`tel:${SOCIAL_LINKS.phone}`}>
              Call {SOCIAL_LINKS.phone}
            </a>
          )}
        </div>
        <nav className="home-social-links" aria-label="Find me online">
          {socialGroups.map(({ label, links }) => (
            <div key={label} className="home-social-group">
              <p>{label}</p>
              {links.map(({ title, href }) => (
                <a
                  key={title}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${title}, ${label.toLowerCase()} (opens in new tab)`}
                >
                  {title} <ArrowIcon external />
                </a>
              ))}
            </div>
          ))}
        </nav>
      </section>
    </main>
  );
}
