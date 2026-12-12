import Image from "next/image";
import Link from "next/link";
import { Newsreader } from "next/font/google";
import { ArrowRight, Heart, MessageCircle, Trophy } from "lucide-react";
import { SectionIntro } from "./marketing";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const PRESS_URL =
  "https://www.magzter.com/stories/newspaper/The-Morning-Standard/A-WHOLE-NEW-BALL-GAME-147939";

function Duotone({
  src,
  alt,
  tone,
  className = "",
  position = "object-center",
}: {
  src: string;
  alt: string;
  tone: "blue" | "yellow";
  className?: string;
  position?: string;
}) {
  return (
    <div className={`relative overflow-hidden ${tone === "blue" ? "bg-[#1e3a8a]" : "bg-[#f5c518]"} ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 1024px) 50vw, 30vw"
        className={`object-cover ${position} ${
          tone === "blue"
            ? "mix-blend-luminosity contrast-125 saturate-0"
            : "mix-blend-multiply contrast-110 grayscale"
        }`}
      />
    </div>
  );
}

function PostHeader({ initial, name, meta }: { initial: string; name: string; meta: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-950 text-xs font-bold text-[#FFF201]">
        {initial}
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-950">{name}</p>
        <p className="text-[11px] text-gray-500">{meta}</p>
      </div>
    </div>
  );
}

function Reactions({ likes, comments }: { likes: string; comments: string }) {
  return (
    <div className="mt-3 flex items-center gap-4 text-xs text-gray-600">
      <span className="inline-flex items-center gap-1.5">
        <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
        {likes} likes
      </span>
      <span className="inline-flex items-center gap-1.5">
        <MessageCircle className="h-3.5 w-3.5" />
        {comments} comments
      </span>
    </div>
  );
}

function FeedCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-[1.35rem] bg-white p-4 shadow-[0_10px_30px_rgba(15,23,42,0.06)]">{children}</div>
  );
}

function PerformanceMock() {
  return (
    <FeedCard>
      <PostHeader initial="A" name="Arjun S." meta="Football · 2h" />
      <p className="mt-3 text-sm leading-5 text-gray-800">
        Weekend league. The score finally lives somewhere other than the group chat.
      </p>
      <div className="mt-3 rounded-2xl bg-gray-950 p-3.5 text-white">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#FFF201]">My performance</p>
          <p className="text-[10px] text-gray-400">as of today</p>
        </div>
        <p className="mt-2 text-sm font-semibold">Arjun S. · Football</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            ["8", "Wins"],
            ["3", "Losses"],
            ["73%", "Win rate"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-xl bg-white/10 px-2 py-2">
              <p className="text-sm font-bold">{value}</p>
              <p className="text-[10px] text-gray-400">{label}</p>
            </div>
          ))}
        </div>
      </div>
      <Reactions likes="24" comments="6" />
    </FeedCard>
  );
}

function ScoreMock() {
  return (
    <FeedCard>
      <PostHeader initial="M" name="Meera K." meta="Football · 1h" />
      <p className="mt-3 text-sm leading-5 text-gray-800">Full time. The result is on the feed before the group chat starts.</p>
      <div className="mt-3 rounded-2xl bg-gray-950 px-4 py-4 text-white">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#FFF201]">Full time · Football</p>
        <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <p className="text-sm font-semibold leading-5">Weekend XI</p>
          <p className="text-3xl font-bold tracking-tight">2–1</p>
          <p className="text-right text-sm font-semibold leading-5">Office FC</p>
        </div>
      </div>
      <Reactions likes="18" comments="4" />
    </FeedCard>
  );
}

function RankingMock() {
  const rows = [
    { rank: "1", name: "ZN FC", pts: "9", you: false },
    { rank: "2", name: "BBFS-A", pts: "4", you: true },
    { rank: "3", name: "BC Gladiators", pts: "3", you: false },
    { rank: "4", name: "Kashmir FC", pts: "1", you: false },
  ];

  return (
    <FeedCard>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">Shared card</p>
          <p className="mt-1 text-sm font-semibold text-gray-950">City league ranking</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF201]">
          <Trophy className="h-5 w-5 text-gray-950" strokeWidth={1.75} />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        {rows.map((row) => (
          <div
            key={row.rank}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${
              row.you ? "bg-[#FFF201]/25 ring-1 ring-[#FFF201]" : "bg-gray-50"
            }`}
          >
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                row.you ? "bg-gray-950 text-[#FFF201]" : "bg-white text-gray-950 ring-1 ring-gray-200"
              }`}
            >
              {row.rank}
            </span>
            <span className="flex-1 text-sm font-semibold text-gray-950">
              {row.name}
              {row.you ? <span className="ml-2 text-[11px] font-medium text-gray-500">You</span> : null}
            </span>
            <span className="text-sm font-semibold text-gray-950">{row.pts}</span>
          </div>
        ))}
      </div>
      <Reactions likes="31" comments="9" />
    </FeedCard>
  );
}

function TwoTone({ lead, rest, className = "" }: { lead: string; rest: string; className?: string }) {
  return (
    <p className={`text-balance font-semibold leading-[1.15] tracking-tight ${className}`}>
      <span className="text-gray-950">{lead}</span> <span className="text-gray-400">{rest}</span>
    </p>
  );
}

const tile =
  "group relative overflow-hidden rounded-[2rem] bg-[#e9e9ec] ring-1 ring-black/[0.03] transition-colors duration-300 hover:bg-[#e4e4e8]";

export function FeedsSection() {
  return (
    <section id="feeds" className="scroll-mt-24 bg-[#f3f3f4] py-16 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionIntro
          align="center"
          eyebrow="On Xplore"
          title="Why players post on Feeds"
          description="Stats, match scores, wins and losses, player performances and tournament rankings. One place to share them."
        />

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:mt-14 lg:grid-cols-3">
          {/* Tall card: performance post + CTA */}
          <article data-reveal="feature-card" className={`${tile} flex flex-col p-4 sm:p-5 md:row-span-2`}>
            <div className="flex flex-1 items-center rounded-[1.6rem] bg-white/70 p-3 sm:p-5">
              <div className="w-full transition-transform duration-500 group-hover:-translate-y-1">
                <PerformanceMock />
              </div>
            </div>
            <div className="px-2 pb-2 pt-8">
              <TwoTone
                lead="Post the result"
                rest="while the game is still the conversation."
                className="text-[1.6rem] sm:text-[1.85rem]"
              />
              <Link
                href="/players"
                className="mt-6 inline-flex items-center gap-3 rounded-full bg-gray-950 py-1.5 pl-5 pr-1.5 text-sm font-semibold text-white transition hover:bg-gray-800"
              >
                Open in the app
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-gray-950">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </div>
          </article>

          {/* Score post */}
          <article data-reveal="feature-card" className={`${tile} flex flex-col p-4 sm:p-5`}>
            <div className="-rotate-[1.5deg] transition-transform duration-500 group-hover:rotate-0">
              <ScoreMock />
            </div>
            <TwoTone
              lead="Match scores"
              rest="your crew can react to."
              className="mt-auto px-2 pb-2 pt-6 text-xl sm:text-[1.35rem]"
            />
          </article>

          {/* Stat card with bleeding ball */}
          <article
            data-reveal="feature-card"
            className={`${tile} flex min-h-[15rem] flex-col justify-end p-6 sm:p-7`}
          >
            <Image
              src="/assets/sports/football.webp"
              alt=""
              width={400}
              height={400}
              sizes="320px"
              className="pointer-events-none absolute -right-12 -top-12 w-48 rotate-12 mix-blend-multiply transition-transform duration-700 group-hover:rotate-[24deg] lg:-right-16 lg:-top-10 lg:w-64"
            />
            <div className="relative">
              <div className="flex items-center gap-2">
                <Heart className="h-7 w-7 fill-rose-500 text-rose-500" />
                <p className="text-6xl font-semibold tracking-tight text-gray-950 sm:text-7xl">24</p>
              </div>
              <p className="mt-3 max-w-[14rem] text-sm leading-5 text-gray-500">
                Likes on a weekend league result, before the team has left the ground.
              </p>
            </div>
          </article>

          {/* Wide card: ranking bleeding off the bottom-right */}
          <article
            data-reveal="feature-card"
            className={`${tile} flex min-h-[22rem] flex-col p-6 sm:p-8 md:col-span-2 md:flex-row md:items-end`}
          >
            <TwoTone
              lead="Tournament rankings,"
              rest="shared as a card your whole league can follow."
              className="relative z-10 text-[1.6rem] sm:text-[1.85rem] md:max-w-[17rem]"
            />
            <div className="relative -mb-24 mt-8 md:absolute md:-bottom-16 md:right-8 md:m-0 md:w-[min(46%,22rem)] lg:right-12">
              <div className="rotate-[2deg] transition-transform duration-500 group-hover:-translate-y-3 group-hover:rotate-0">
                <RankingMock />
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export function PressArticleSection() {
  return (
    <section id="in-the-press" className="scroll-mt-24 bg-[#f6f1e7] py-16 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionIntro
          align="center"
          eyebrow="In the press"
          title="Featured in The New Indian Express"
          description="Amateur sport finally keeps the score. The feature on how Ofside helps players organise games, track results, and keep a record after the weekend."
        />

        <div className="relative mt-10 lg:mt-14">
          <div className="grid h-[28rem] grid-cols-2 grid-rows-2 overflow-hidden bg-black sm:h-[34rem] lg:h-[40rem]">
            <Duotone
              src="/assets/pexels-shvets-production-8007075.jpg"
              alt=""
              tone="blue"
              position="object-[center_80%]"
            />
            <Duotone
              src="/assets/pexels-aboodi-12630113.jpg"
              alt=""
              tone="blue"
              position="object-center"
            />
            <Duotone
              src="/assets/pexels-shvets-production-8007094.jpg"
              alt=""
              tone="yellow"
              position="object-[70%_30%]"
            />
            <Duotone
              src="/assets/pexels-amitrai10-8496276.jpg"
              alt=""
              tone="yellow"
              position="object-center"
            />
          </div>

          <div className="pointer-events-none relative z-10 mx-auto -mt-24 w-[min(78%,18rem)] sm:-mt-32 sm:w-[min(70%,20rem)] lg:absolute lg:inset-y-6 lg:right-8 lg:left-auto lg:mt-0 lg:flex lg:w-auto lg:items-center">
            <Image
              src="/assets/press-social-full.jpg"
              alt="Ofside social graphic for the New Indian Express feature, A Whole New Ball Game"
              width={640}
              height={800}
              className="h-auto w-full object-contain shadow-[0_18px_50px_rgba(0,0,0,0.28)] lg:h-full lg:w-auto"
            />
          </div>

          <div className="relative z-10 mx-0 mt-4 bg-black px-5 py-6 text-white sm:mx-6 sm:px-8 sm:py-8 lg:absolute lg:bottom-8 lg:left-8 lg:mx-0 lg:mt-0 lg:w-[min(100%,24rem)] lg:px-8 lg:py-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80">In the press</span>
              <a
                href={PRESS_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-3 py-1 text-[11px] font-semibold text-white transition hover:border-white/60"
              >
                <span className="h-1.5 w-1.5 bg-[#FFF201]" />
                The New Indian Express
              </a>
            </div>
            <h3
              className={`${newsreader.className} mt-4 text-[1.85rem] font-semibold leading-[1.05] tracking-tight text-white sm:text-4xl lg:text-[2.65rem]`}
            >
              A whole new ball game: amateur sport finally keeps the score
            </h3>
            <div className="mt-5 h-px w-16 bg-white" />
            <p className="mt-4 max-w-xl text-sm leading-6 text-white/75 sm:text-[15px] sm:leading-7">
              A new platform is helping amateur players organise games, track scores and keep their sporting record
              alive past the weekend. Ofside brings match setup, live scoring, player stats and tournaments into one
              place.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,38rem)_1fr] lg:items-start lg:gap-10">
          <p className="text-sm leading-6 text-gray-600">
            Hardik Jain, co-founder, on giving everyday players a sporting identity beyond the game. Featured in The
            New Indian Express (The Morning Standard).
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:justify-end lg:gap-8">
            <p className="text-sm text-gray-800">
              <span className="font-semibold">Rishabh Thakur</span>
              <span className="text-gray-500"> · 26 November 2026</span>
            </p>
            <a
              href={PRESS_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-gray-950 underline decoration-gray-300 underline-offset-4 transition hover:decoration-gray-950"
            >
              Read the feature
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
