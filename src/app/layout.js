import localFont from "next/font/local";
import { getPortfolioContent } from "@/lib/portfolio";
import { settingsFor } from "@/lib/site-settings";
import "./globals.css";
import "./portfolio.css";

const dmSans = localFont({
  src: "./fonts/dm-sans.woff2",
  variable: "--font-body",
  weight: "400 700",
  display: "swap",
});

const syne = localFont({
  src: "./fonts/syne.woff2",
  variable: "--font-display",
  weight: "400 800",
  display: "swap",
});

const instrumentSerif = localFont({
  src: "./fonts/instrument-serif-italic.woff2",
  variable: "--font-accent",
  weight: "400",
  style: "italic",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const viewport = { colorScheme: "light dark" };

export async function generateMetadata() {
  const content = await getPortfolioContent().catch(() => null);
  const { identity, pages } = content?.site ?? settingsFor();
  const name = `${identity.firstName} ${identity.lastName}`;
  return {
    title: { default: pages.seoTitle || `${name} | ${content?.profile.headline ?? "Software Developer (Intern)"}`, template: `%s | ${name}` },
    description: pages.seoDescription,
  };
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${syne.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#1B1B1B] text-white">
        {children}
      </body>
    </html>
  );
}
