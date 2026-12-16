import Image from "next/image";
import { unstable_cache } from "next/cache";
import { formatInr } from "@/lib/eventConfig";
import {
  teamEntryFeeInr,
  type FootballTournamentConfig,
} from "@/lib/footballTournamentConfig";
import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/mobileAppLinks";
import { connectToDB } from "@/lib/mongo";
import FootballTeamRegistration from "@/models/FootballTeamRegistration";
import TeamRegistrationForm from "./TeamRegistrationForm";

const getPaidTeams = unstable_cache(
  async (slug: string): Promise<number> => {
    if (!process.env.MONGODB_URI) return 0;
    try {
      await connectToDB();
      return await FootballTeamRegistration.countDocuments({ eventSlug: slug, paymentStatus: "paid" });
    } catch {
      return 0;
    }
  },
  ["football-tournament-paid-teams"],
  { revalidate: 30 }
);

function SectionHead({ num, eyebrow, title }: { num: string; eyebrow: string; title: string }) {
  return (
    <div className="flex items-end gap-3">
      <span className="font-mono text-[13px] font-bold text-[#b5a800]">{num}</span>
      <div>
        <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#999]">/ {eyebrow}</p>
        <h2 className="mt-0.5 text-xl font-bold tracking-tight text-[#1c1c1c] sm:text-2xl">{title}</h2>
      </div>
    </div>
  );
}

export default async function TournamentLanding({ tournament }: { tournament: FootballTournamentConfig }) {
  const paidTeams = await getPaidTeams(tournament.slug);
  const slotsLeft = Math.max(0, tournament.maxTeams - paidTeams);
  const full = slotsLeft === 0;
  const fee = teamEntryFeeInr(tournament);

  const stats = [
    { value: String(tournament.maxTeams), label: "Teams", sub: full ? "All slots full" : `${slotsLeft} slots left` },
    { value: `${tournament.startersCount}+${tournament.substitutesCount}`, label: "Squad", sub: "Players + subs" },
    { value: `₹${formatInr(fee)}`, label: "Entry", sub: "Per team" },
    { value: "LIVE", label: "Scoring", sub: "On the Ofside app" },
  ];

  const keyInfo = [
    { label: "Dates", value: tournament.date },
    { label: "Timings", value: tournament.timeWindow },
    { label: "Venue", value: tournament.venueName },
    { label: "City", value: tournament.city },
    { label: "Format", value: tournament.format },
    { label: "Registration", value: "Per team · manager verifies by email" },
  ];

  return (
    <main className="min-h-screen bg-[#f5f5f5] text-[#1c1c1c]">
      <div className="mx-auto max-w-7xl px-3 pb-28 pt-4 sm:px-4 sm:pb-16 sm:pt-8 lg:px-6">
        {/* ===================== HERO ===================== */}
        <section className="relative overflow-hidden rounded-2xl bg-[#0b0b0d] sm:rounded-3xl">
          <Image
            src="/assets/sports/football.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-45"
            aria-hidden
          />
          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(8,8,10,0.95)_0%,rgba(8,8,10,0.55)_55%,rgba(8,8,10,0.35)_100%)]" />
          <div className="relative z-10 flex min-h-[360px] flex-col justify-between gap-8 p-4 sm:min-h-[440px] sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FFF201]" />
                {tournament.scoringPartnerNote}
              </span>
              {!tournament.detailsFinal ? (
                <span className="rounded-full bg-[#FFF201] px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.06em] text-[#1c1c1c]">
                  Dates &amp; venue announcing soon
                </span>
              ) : null}
            </div>

            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#FFF201]">
                  {tournament.edition}
                </p>
                <h1 className="mt-2 text-[2rem] font-black uppercase leading-[0.95] tracking-tight text-white sm:text-[3.4rem] lg:text-[4rem]">
                  {tournament.name}
                </h1>
                <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-white/75 sm:text-[15px]">
                  {tournament.tagline}
                </p>
                <p className="mt-3 text-[13px] font-medium text-white/70">
                  {tournament.date} · {tournament.venueName}
                </p>
              </div>
              <div className="hidden shrink-0 flex-col items-end gap-3 lg:flex">
                <div className="text-right text-white">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-white/55">Per team</p>
                  <p className="mt-0.5 text-4xl font-bold leading-none">₹{formatInr(fee)}</p>
                </div>
                <a
                  href="#register"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FFF201] px-7 py-3.5 text-sm font-bold text-[#1c1c1c] transition hover:brightness-95"
                >
                  {full ? "Registrations full" : "Register your team"} →
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* stat strip */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-4 sm:grid-cols-4 sm:gap-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border border-[#e8e8e8] bg-white px-3.5 py-3">
              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#999]">{s.label}</p>
              <p className="mt-1 text-xl font-black tracking-tight sm:text-2xl">{s.value}</p>
              <p className="text-[11px] text-[#888]">{s.sub}</p>
            </div>
          ))}
        </div>

        {/* ===================== BODY ===================== */}
        <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_480px] lg:items-start xl:grid-cols-[minmax(0,1fr)_520px] xl:gap-10">
          <div className="min-w-0 space-y-10">
            <section id="about" className="scroll-mt-24">
              <SectionHead num="01" eyebrow="About" title="The tournament" />
              <p className="mt-4 text-[15px] leading-relaxed text-[#4d4d4d]">{tournament.shortDescription}</p>
              <p className="mt-3 text-[15px] leading-relaxed text-[#4d4d4d]">{tournament.formIntro}</p>
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {tournament.highlights.map((h, i) => (
                  <div key={h.title} className="rounded-xl border border-[#e8e8e8] bg-white p-4">
                    <p className="font-mono text-[11px] font-bold text-[#b5a800]">0{i + 1}</p>
                    <p className="mt-1 text-[15px] font-bold">{h.title}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-[#666]">{h.body}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="details" className="scroll-mt-24">
              <SectionHead num="02" eyebrow="Key info" title="When, where & format" />
              <div className="mt-4 overflow-hidden rounded-2xl border border-[#e8e8e8] bg-white">
                {keyInfo.map((k, i) => (
                  <div
                    key={k.label}
                    className={`grid grid-cols-[7rem_1fr] gap-3 px-4 py-3 text-[14px] sm:px-5 ${i > 0 ? "border-t border-[#f0f0f0]" : ""}`}
                  >
                    <span className="text-[#888]">{k.label}</span>
                    <span className="font-semibold">{k.value}</span>
                  </div>
                ))}
                <div className="border-t border-[#e8e8e8] bg-[#fafafa] px-4 py-2.5 text-[13px] text-[#666] sm:px-5">
                  {tournament.reportingNote}
                </div>
              </div>
            </section>

            <section id="inclusions" className="scroll-mt-24">
              <SectionHead num="03" eyebrow="Inclusions" title="What your team gets" />
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {tournament.inclusions.map((item) => (
                  <li key={item} className="flex gap-2.5 rounded-xl border border-[#e8e8e8] bg-white px-3.5 py-3 text-[14px] leading-snug">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FFF201] text-[11px] font-black">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section id="how" className="scroll-mt-24">
              <SectionHead num="04" eyebrow="How to register" title="Steps to register" />
              <ol className="mt-4 grid gap-2 sm:grid-cols-2">
                {[
                  "Team name, optional team email and team logo",
                  "Coach / manager name and email",
                  `${tournament.startersCount} players (incl. Captain & Goalkeeper) — names & emails`,
                  `${tournament.substitutesCount} substitutes — names & emails`,
                  "Accept Terms, review Inclusions, sign the Declaration",
                  "Verify the manager email and pay the team entry",
                ].map((s, i) => (
                  <li key={s} className="flex gap-3 rounded-xl border border-[#e8e8e8] bg-white px-3.5 py-3 text-[14px]">
                    <span className="font-mono text-[12px] font-bold text-[#b5a800]">{String(i + 1).padStart(2, "0")}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </section>

            <section id="faq" className="scroll-mt-24">
              <SectionHead num="05" eyebrow="FAQs" title="Frequently asked" />
              <div className="mt-4 divide-y divide-[#e8e8e8] border-y border-[#e8e8e8]">
                {tournament.faqs.map((f) => (
                  <details key={f.q} className="group py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold">
                      {f.q}
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#eee] text-base leading-none text-[#666] transition group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-2.5 text-[14px] leading-relaxed text-[#666]">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>

            <section id="terms" className="scroll-mt-24">
              <SectionHead num="06" eyebrow="Terms" title="Terms and Conditions" />
              <div className="mt-4 space-y-3 rounded-2xl border border-[#e8e8e8] bg-white p-4 text-[14px] leading-relaxed text-[#555] sm:p-5">
                {tournament.terms.map((t, i) => (
                  <div key={t.title}>
                    <p className="font-semibold text-[#1c1c1c]">{i + 1}. {t.title}</p>
                    <p className="mt-0.5">{t.body}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-[#e8e8e8] bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#888]">Organised by</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FFF201] p-2">
                    <Image src="/assets/ofside-logo.png" alt="Ofside" width={48} height={48} className="h-full w-full object-contain" />
                  </div>
                  <div>
                    <p className="text-base font-bold leading-tight">
                      Ofside <span className="font-normal text-[#666]">· {tournament.scoringPartnerNote.replace("Official ", "")}</span>
                    </p>
                    <p className="mt-1 text-[12px] text-[#888]">
                      Queries:{" "}
                      <a className="font-semibold text-[#1c1c1c] underline" href={`mailto:${tournament.supportEmail}`}>
                        {tournament.supportEmail}
                      </a>
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-[#e5e5e5] px-3 py-2 text-[12px] font-bold">
                    <Image src="/assets/playstore.webp" alt="" width={20} height={20} className="h-5 w-5 rounded" /> Google Play
                  </a>
                  <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-[#e5e5e5] px-3 py-2 text-[12px] font-bold">
                    <Image src="/assets/appstore.webp" alt="" width={20} height={20} className="h-5 w-5 rounded" /> App Store
                  </a>
                </div>
              </div>
            </section>
          </div>

          {/* registration — sticky on desktop, inline (after content) on mobile */}
          <aside id="register" className="scroll-mt-4 lg:sticky lg:top-24 lg:max-h-[calc(100vh-6.5rem)] lg:overflow-y-auto lg:pb-2 [scrollbar-width:thin]">
            <h2 className="mb-3 text-center text-xl font-bold tracking-tight lg:hidden">Register your team</h2>
            <TeamRegistrationForm tournament={tournament} slotsFull={full} />
            <p className="mt-2 px-1 text-center text-xs text-[#888]">
              {full ? "All team slots are taken." : `${slotsLeft} of ${tournament.maxTeams} team slots left`}
            </p>
          </aside>
        </div>
      </div>

      {/* mobile sticky CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e8e8e8] bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-4">
          <div>
            <p className="text-xl font-bold">
              ₹{formatInr(fee)} <span className="text-xs font-normal text-[#888]">- Per team</span>
            </p>
            <p className="text-[11px] text-[#888]">{full ? "All slots full" : `${slotsLeft} team slots left`}</p>
          </div>
          <a href="#register" className="rounded-xl bg-[#FFF201] px-6 py-3 text-sm font-bold text-[#1c1c1c]">
            {full ? "View" : "Register team"}
          </a>
        </div>
      </div>
    </main>
  );
}
