import type { Metadata } from "next";
import { Bricolage_Grotesque, Manrope, Space_Mono } from "next/font/google";
import { AskProvider } from "@/lib/ask-context";
import AskBrain from "@/components/ask/AskBrain";
import BrainNav from "@/components/nav/BrainNav";
import PageTransition from "@/components/nav/PageTransition";
import WorldProvider from "@/components/stage/WorldProvider";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
const spaceMono = Space_Mono({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-space-mono" });

const description =
  "Rohan Untawale builds the engineering around AI models: RAG pipelines, rate-limited LLM agents, real-time speech and vision, and a distress-response drone.";

export const metadata: Metadata = {
  metadataBase: new URL("https://rohanuntawaleportfolio.vercel.app"),
  title: { default: "Rohan Untawale, AI Engineer", template: "%s · Rohan Untawale" },
  description,
  keywords: ["Rohan Untawale", "AI engineer", "RAG", "LLM agents", "FastAPI", "portfolio"],
  authors: [{ name: "Rohan Ninad Untawale" }],
  openGraph: {
    title: "Rohan Untawale, AI Engineer",
    description,
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${manrope.variable} ${spaceMono.variable}`}>
      <body className="min-h-screen antialiased">
        <AskProvider>
          <WorldProvider>
            <PageTransition before={<BrainNav />} after={<AskBrain />}>
              {children}
            </PageTransition>
          </WorldProvider>
        </AskProvider>
      </body>
    </html>
  );
}
