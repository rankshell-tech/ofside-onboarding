// Single source of truth for the football tournament landing page + team registration APIs.
// Keep in sync with ofside-app-backend src/constants/footballTournament.ts (slug + collection).
//
// PLACEHOLDERS — update before launch:
//   name / date / timeWindow / venue*, entryFeeInr, maxTeams, terms / inclusions / declaration text.

export type SquadSlot = {
  /** Stable key stored on the registration (e.g. "captain", "player3", "sub1"). */
  key: string;
  /** Label shown on the form (matches the Google Form wording). */
  label: string;
  role: "captain" | "goalkeeper" | "player" | "substitute";
};

/** Captain + Goalkeeper + Players 3–11 (11 starters). */
export const STARTER_SLOTS: SquadSlot[] = [
  { key: "captain", label: "Team Captain", role: "captain" },
  { key: "goalkeeper", label: "Team Goal Keeper", role: "goalkeeper" },
  ...Array.from({ length: 9 }, (_, i) => ({
    key: `player${i + 3}`,
    label: `Player ${i + 3}`,
    role: "player" as const,
  })),
];

/** Substitute 1–5. */
export const SUBSTITUTE_SLOTS: SquadSlot[] = Array.from({ length: 5 }, (_, i) => ({
  key: `sub${i + 1}`,
  label: `Substitute ${i + 1}`,
  role: "substitute" as const,
}));

export const SQUAD_SLOTS: SquadSlot[] = [...STARTER_SLOTS, ...SUBSTITUTE_SLOTS];

const TOURNAMENT_BASE = {
  name: "Ofside Football League",
  seriesName: "OFSIDE FOOTBALL LEAGUE",
  edition: "Season 1 · Team registrations open",
  tagline: "Register your squad. Every goal, scored live on Ofside.",
  shortDescription:
    "An 11-a-side football tournament for teams across the city — with live digital scoring, player stats and tournament records on the Ofside app.",
  sport: "Football",
  format: "11-a-side · 5 substitutes",
  /** false = dates / venue are still placeholders; the page shows "to be announced". */
  detailsFinal: false,
  date: "Dates to be announced",
  dateShort: "Dates TBA",
  timeWindow: "Timings to be announced",
  reportingNote: "Reporting time will be shared with registered teams.",
  venueName: "Venue to be announced",
  venueAddress: "Venue details will be shared with registered teams.",
  city: "Delhi NCR",
  mapsUrl: null as string | null,

  currency: "INR",
  maxTeams: 16,
  startersCount: STARTER_SLOTS.length,
  substitutesCount: SUBSTITUTE_SLOTS.length,
  playersPerTeam: SQUAD_SLOTS.length,

  scoringPartnerNote: "Official Scoring & Analytics Partner: Ofside",
  formIntro:
    "Share the details of all participating team members, including the Captain, Goalkeeper, Manager and Substitute Players. The information is used for tournament configuration, digital match scoring, player statistics, performance tracking and tournament records through the Ofside App.",
  supportEmail: "play@ofside.in",

  highlights: [
    {
      title: "Live digital scoring",
      body: "Every match scored live on the Ofside app — goals, cards, substitutions and results in real time.",
    },
    {
      title: "Player stats & leaderboards",
      body: "Goals, assists and appearances tracked for every registered player, with tournament leaderboards.",
    },
    {
      title: "Points table & fixtures",
      body: "Fixtures, standings and knockout brackets updated automatically after every match.",
    },
    {
      title: "Permanent tournament records",
      body: "Team and player records stay on Ofside — share them, revisit them, build your football profile.",
    },
  ],

  /** Shown on the Inclusions step + landing page. DRAFT — review before launch. */
  inclusions: [
    "Tournament entry for 1 team (11 players + 5 substitutes) and 1 team manager/coach",
    "Live digital match scoring for every fixture on the Ofside app",
    "Individual player profiles with goals, assists, cards and appearances tracked",
    "Live points table, fixtures and knockout bracket on the Ofside app",
    "Tournament leaderboards (top scorers, assists and more)",
    "Permanent team and player records for the tournament on Ofside",
    "Match officials for all scheduled fixtures",
  ],

  /** Shown on the Terms step. DRAFT — review before launch. */
  terms: [
    {
      title: "Eligibility & squad",
      body: "Each team registers 11 players and 5 substitutes, plus 1 team manager/coach. Only registered players may take the field. A player may represent only one team in the tournament.",
    },
    {
      title: "Squad changes",
      body: "Squad changes after registration are allowed only with prior written approval from the organisers (play@ofside.in) and before the team's first fixture.",
    },
    {
      title: "Fixtures & reporting",
      body: "Teams must report at the venue at the time shared by the organisers. A team not ready to play within 10 minutes of the scheduled kick-off may forfeit the match.",
    },
    {
      title: "Rules & officials",
      body: "Matches follow the tournament rulebook shared by the organisers. Decisions of the match officials and the organising committee are final and binding.",
    },
    {
      title: "Conduct",
      body: "Abusive behaviour, violence or unsporting conduct towards players, officials or staff can lead to suspension or disqualification of the player or the whole team without refund.",
    },
    {
      title: "Fees & refunds",
      body: "The entry fee is per team and is non-refundable, except if the organisers cancel the tournament, in which case the entry fee is refunded to the original payment method.",
    },
    {
      title: "Changes to the event",
      body: "The organisers may change dates, timings, venue or format for reasons beyond their control (weather, venue availability, safety). Registered teams will be informed by email.",
    },
    {
      title: "Data & media",
      body: "Player names and emails are used for tournament configuration, digital match scoring, player statistics, performance tracking and tournament records on the Ofside app. Matches may be photographed or recorded and used by Ofside for promotion.",
    },
  ],

  /** Declaration the team manager accepts. DRAFT — review before launch. */
  declaration: [
    "I am the authorised manager/coach of this team and I am submitting these details on behalf of all listed players.",
    "All player and team details provided are accurate and complete, and every listed player has agreed to take part.",
    "All players are medically fit to play competitive football and participate at their own risk; the organisers are not liable for injuries, loss or damage to personal belongings.",
    "Our team will abide by the tournament rules, the decisions of the match officials and the Terms & Conditions.",
  ],

  faqs: [
    {
      q: "How many players can we register?",
      a: "11 players (including the Captain and Goalkeeper) and 5 substitutes — 16 players in total — plus 1 team manager/coach.",
    },
    {
      q: "Why do you need every player's email?",
      a: "Each player gets an Ofside profile for the tournament so their goals, assists, cards and appearances are tracked and saved in the Ofside app.",
    },
    {
      q: "How does verification work?",
      a: "We send a 6-digit code to the manager's email before payment. Once paid, the team is registered and a confirmation is emailed to the manager.",
    },
    {
      q: "Can I change my squad later?",
      a: "Write to play@ofside.in before your first fixture. Changes are allowed only with organiser approval.",
    },
    {
      q: "Is the entry fee refundable?",
      a: "Entries are non-refundable, except if the organisers cancel the tournament.",
    },
  ],
} as const;

/** Public tournament. Do not change slug once registrations exist. */
export const FOOTBALL_TOURNAMENT = {
  ...TOURNAMENT_BASE,
  /** Mongo / API id — do not change once registrations exist. */
  slug: "ofside-football-league-s1",
  /** Public landing URL path under /events/… */
  path: "ofside-football-league",
  /** PLACEHOLDER team entry fee (INR, per team). Update before launch. */
  entryFeeInr: 5000,
  /** Keep noindex until the placeholders above are final. */
  noindex: true,
  registrationOpen: true,
  completed: false,
};

/** Noindex ₹2 test copy (separate slug so it never touches real registrations / counts). */
export const FOOTBALL_TOURNAMENT_TEST = {
  ...TOURNAMENT_BASE,
  slug: "ofside-football-league-s1-test",
  path: "ofside-football-league-test",
  entryFeeInr: 2,
  noindex: true,
  registrationOpen: true,
  completed: false,
};

export type FootballTournamentConfig = typeof FOOTBALL_TOURNAMENT;

const BY_SLUG: Record<string, FootballTournamentConfig> = {
  [FOOTBALL_TOURNAMENT.slug]: FOOTBALL_TOURNAMENT,
  [FOOTBALL_TOURNAMENT_TEST.slug]: FOOTBALL_TOURNAMENT_TEST,
};

export function getFootballTournamentBySlug(
  slug: string | null | undefined
): FootballTournamentConfig | null {
  if (!slug) return null;
  return BY_SLUG[slug] ?? null;
}

export function isRegistrationOpen(t: FootballTournamentConfig): boolean {
  return t.registrationOpen && !t.completed;
}

/** Final payable amount for one team checkout. */
export function teamEntryFeeInr(t: FootballTournamentConfig): number {
  return Math.round(t.entryFeeInr * 100) / 100;
}

export const TEAM_LOGO_MAX_BYTES = 10 * 1024 * 1024;
export const TEAM_LOGO_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
