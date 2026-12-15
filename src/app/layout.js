import { Geist, Geist_Mono } from "next/font/google";
import { getPortfolioContent } from "@/lib/portfolio";
import { settingsFor } from "@/lib/site-settings";
import "./globals.css";
import "./portfolio.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport = { colorScheme: "light dark" };

export async function generateMetadata() {
  const content = await getPortfolioContent().catch(() => null);
  const { identity, pages } = content?.site ?? settingsFor();
  const name = `${identity.firstName} ${identity.lastName}`;
  return {
    title: { default: pages.seoTitle || `${name} | ${content?.profile.headline ?? "Software Developer"}`, template: `%s | ${name}` },
    description: pages.seoDescription,
  };
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#1B1B1B] text-white">
        {children}
      </body>
    </html>
  );
}
