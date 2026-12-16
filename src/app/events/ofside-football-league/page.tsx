import type { Metadata } from "next";
import { FOOTBALL_TOURNAMENT } from "@/lib/footballTournamentConfig";
import TournamentLanding from "./TournamentLanding";

const t = FOOTBALL_TOURNAMENT;

export const metadata: Metadata = {
  title: `${t.name} · Team Registration | Ofside`,
  description: `${t.shortDescription} Register your team: ${t.startersCount} players + ${t.substitutesCount} substitutes.`,
  robots: t.noindex
    ? { index: false, follow: false, googleBot: { index: false, follow: false } }
    : { index: true, follow: true },
  openGraph: {
    title: `${t.name} · Team Registration`,
    description: t.tagline,
    type: "website",
  },
};

export const revalidate = 30;

export default function FootballTournamentPage() {
  return <TournamentLanding tournament={t} />;
}
