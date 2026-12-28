import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { AskProvider } from "@/lib/ask-context";
import AskBrain from "@/components/ask/AskBrain";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

const plexMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-plex-mono",
});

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
    <html lang="en" className={`${archivo.variable} ${plexMono.variable}`}>
      <body className="min-h-screen antialiased">
        <AskProvider>
          {children}
          <AskBrain />
        </AskProvider>
      </body>
    </html>
  );
}
