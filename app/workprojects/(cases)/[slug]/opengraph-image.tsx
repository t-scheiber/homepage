import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { workProjects } from "@/lib/work-projects";

export const alt = "Case study by Thomas Scheiber";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamicParams = false;
export const generateStaticParams = () =>
  workProjects.map(({ slug }) => ({ slug }));

const font = (file: string) =>
  readFile(join(process.cwd(), "app/fonts/og", file));

// Mineral theme values from styles/themes.css.
const ink = "#1b302e";
const muted = "#435e58";
const accent = "#245e4a";
const line = "#c4d0c9";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const index = workProjects.findIndex((project) => project.slug === slug);
  const project = workProjects[index];
  const [regular, semibold, mono] = await Promise.all([
    font("Inter-400.ttf"),
    font("Inter-600.ttf"),
    font("JetBrainsMono-500.ttf"),
  ]);
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 72px",
        background: "linear-gradient(135deg, #f4f7f3, #dde7e1)",
        color: ink,
        fontFamily: "Inter",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", width: 540 }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 21 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 46,
              height: 46,
              marginRight: 14,
              border: `1px solid ${muted}`,
              borderRadius: 12,
              color: accent,
              fontSize: 22,
              fontWeight: 600,
            }}
          >
            ts.
          </div>
          <span style={{ fontWeight: 600 }}>Thomas Scheiber</span>
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 40,
            fontFamily: "JetBrains Mono",
            fontSize: 19,
            color: accent,
          }}
        >
          {`Case study ${index + 1} of ${workProjects.length} · ${project.shortTitle}`}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 14,
            fontSize: 56,
            fontWeight: 600,
            lineHeight: 1.08,
            letterSpacing: -2.2,
          }}
        >
          {project.title}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: 460,
          padding: "12px 28px",
          border: `1px solid ${muted}`,
          borderRadius: 16,
          background: "#f8fbf7",
        }}
      >
        {project.flow.map((step, position) => (
          <div
            key={step.label}
            style={{
              display: "flex",
              padding: "15px 0",
              borderTop: position ? `1px solid ${line}` : "none",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 28,
                height: 28,
                marginRight: 16,
                border: `1px solid ${accent}`,
                borderRadius: 14,
                color: accent,
                fontFamily: "JetBrains Mono",
                fontSize: 14,
              }}
            >
              {position + 1}
            </div>
            <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <span style={{ fontSize: 19, fontWeight: 600 }}>
                {step.label}
              </span>
              <span style={{ marginTop: 3, fontSize: 17, color: muted }}>
                {step.detail}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Inter", data: regular, weight: 400 },
        { name: "Inter", data: semibold, weight: 600 },
        { name: "JetBrains Mono", data: mono, weight: 500 },
      ],
    },
  );
}
