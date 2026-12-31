import { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "@/styles/globals.css";
import "@/styles/portfolio.css";
import "@/styles/home.css";
import "@/styles/themes.css";
import "@/styles/pdf-viewer.css";
import ParticlesLoader from "@/components/ParticlesLoader";
import StructuredData from "@/components/StructuredData";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/Footer";
import { SITE_URL } from "@/lib/constants";
import { themeInitScript } from "@/lib/theme-init";

// Latin subset of the upstream Inter variable font (see app/fonts/provenance.json).
const inter = localFont({
  src: "./fonts/Inter-variable-latin.woff2",
  display: "swap",
  weight: "300 700",
  variable: "--font-inter",
});

// Monospace for status and meta labels only (see DESIGN.md).
const mono = localFont({
  src: "./fonts/JetBrainsMono-latin.woff2",
  display: "swap",
  weight: "400 600",
  variable: "--font-mono",
});

// Viewport configuration for optimal mobile display
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#edf2ed" },
    { media: "(prefers-color-scheme: dark)", color: "#14232e" },
  ],
};

const description =
  "Thomas Scheiber is a freelance software engineer in Vienna. Explore his hotel video editor, publishing tools and interactive demos of everyday IT tasks.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Thomas Scheiber, automation & AI tooling",
    template: "%s | Thomas Scheiber",
  },
  description,
  authors: [{ name: "Thomas Scheiber", url: "https://thomasscheiber.com" }],
  creator: "Thomas Scheiber",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://thomasscheiber.com",
    title: "Thomas Scheiber, automation & AI tooling",
    description,
    siteName: "Thomas Scheiber",
  },
  twitter: {
    card: "summary_large_image",
    title: "Thomas Scheiber, automation & AI tooling",
    description,
  },
  icons: {
    icon: [
      {
        url: "/files/favicons/favicon-32x32.png",
        sizes: "32x32",
        type: "image/png",
      },
      {
        url: "/files/favicons/favicon-16x16.png",
        sizes: "16x16",
        type: "image/png",
      },
    ],
    apple: [
      {
        url: "/files/favicons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  manifest: "/files/favicons/site.webmanifest",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

// Pages are rebuilt after ten minutes, so the job change in lib/job-change.ts
// appears on time without a deploy.
export const revalidate = 600;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${mono.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <StructuredData />
        {/* Cloudflare Rocket Loader delays scripts until after the first paint,
            which flashed the wrong theme. data-cfasync opts this one out. */}
        <script
          data-cfasync="false"
          dangerouslySetInnerHTML={{ __html: themeInitScript }}
        />
      </head>
      <body className={inter.className}>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <Footer />
        <ParticlesLoader />
      </body>
    </html>
  );
}
