import type { Metadata } from "next";
import { FOOTBALL_TOURNAMENT_TEST } from "@/lib/footballTournamentConfig";
import TournamentLanding from "../ofside-football-league/TournamentLanding";

/** ₹2 test copy of the football tournament (separate slug, noindex). */
export const metadata: Metadata = {
  title: `[TEST] ${FOOTBALL_TOURNAMENT_TEST.name} · Team Registration | Ofside`,
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export const revalidate = 30;

export default function FootballTournamentTestPage() {
  return <TournamentLanding tournament={FOOTBALL_TOURNAMENT_TEST} />;
}
