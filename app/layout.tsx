import type { Metadata } from "next";
import { Fraunces, Spectral, IBM_Plex_Mono } from "next/font/google";
import { GameProvider } from "@/lib/game-context";
import { AskProvider } from "@/lib/ask-context";
import AchievementToast from "@/components/hud/AchievementToast";
import AskBrain from "@/components/ask/AskBrain";
import SpaceBackground from "@/components/bg/SpaceBackground";
import "./globals.css";

const fraunces = Fraunces({
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-fraunces",
});

const spectral = Spectral({
  weight: ["300", "400", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-spectral",
});

const plexMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-plex-mono",
});

export const metadata: Metadata = {
  title: "Rohan Untawale — Second Brain",
  description:
    "The knowledge-graph portfolio of Rohan Untawale, AI/ML and computer-vision engineer. Explore a living constellation of projects, skills and experience — or skip straight to the facts.",
  keywords: [
    "Rohan Untawale",
    "AI engineer",
    "Machine Learning",
    "Computer Vision",
    "RAG",
    "portfolio",
  ],
  authors: [{ name: "Rohan Ninad Untawale" }],
  openGraph: {
    title: "Rohan Untawale — Second Brain",
    description:
      "An explorable knowledge graph as a portfolio: projects, skills and experience as a living constellation.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${spectral.variable} ${plexMono.variable}`}
    >
      <body className="bg-ink text-paper antialiased relative min-h-screen">
        <SpaceBackground />
        <GameProvider>
          <AskProvider>
            {children}
            <AskBrain />
            <AchievementToast />
          </AskProvider>
        </GameProvider>
      </body>
    </html>
  );
}
