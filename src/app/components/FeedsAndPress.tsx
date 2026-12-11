import Image from "next/image";
import Link from "next/link";
import { Newsreader } from "next/font/google";
import { ArrowRight, Heart, MessageCircle, Trophy } from "lucide-react";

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

function FeedPostMock() {
  return (
    <div className="rounded-[1.35rem] bg-white p-4 shadow-[0_10px_30px_rgba(15,23,42,0.06)]">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-950 text-xs font-bold text-[#FFF201]">
          A
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-950">Arjun S.</p>
          <p className="text-[11px] text-gray-500">Football · 2h</p>
        </div>
      </div>
      <p className="mt-3 text-sm leading-5 text-gray-800">Weekend league. The score finally lives somewhere other than the group chat.</p>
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
      <div className="mt-3 flex items-center gap-4 text-xs text-gray-600">
        <span className="inline-flex items-center gap-1.5">
          <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
          24 likes
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MessageCircle className="h-3.5 w-3.5" />
          6 comments
        </span>
      </div>
    </div>
  );
}

export function FeedsSection() {
  return (
    <section id="feeds" className="scroll-mt-24 bg-[#f3f3f4] py-16 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gray-400">On Xplore</p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-gray-950 sm:text-4xl md:text-[2.7rem] md:leading-[1.15]">
            Why players post on Feeds
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-gray-500 sm:text-lg">
            Stats, match scores, wins and losses, player performances and tournament rankings. One place to share them.
          </p>
          <span className="absolute -right-2 -top-2 hidden rounded-2xl bg-white px-5 py-2.5 text-lg font-semibold tracking-tight text-gray-950 shadow-[0_10px_30px_rgba(15,23,42,0.08)] sm:inline-flex">
            feeds
          </span>
        </div>

        <div className="mt-10 grid gap-4 lg:mt-14 lg:grid-cols-[1.05fr_1.2fr_0.95fr] lg:grid-rows-[auto_auto] lg:gap-4">
          <article
            data-reveal="feature-card"
            className="flex flex-col rounded-[1.75rem] bg-[#f7f7f8] p-4 shadow-[0_1px_0_rgba(15,23,42,0.04)] ring-1 ring-black/[0.04] lg:row-span-2 lg:p-5"
          >
            <FeedPostMock />
            <p className="mt-5 px-1 text-lg font-semibold leading-snug tracking-tight text-gray-950 sm:text-xl">
              Post the result while the game is still the conversation.
            </p>
            <div className="min-h-4 flex-1" />
            <Link
              href="/players"
              className="mt-auto inline-flex w-fit items-center gap-2 rounded-full bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800"
            >
              Open in the app
              <ArrowRight className="h-4 w-4" />
            </Link>
          </article>

          <article
            data-reveal="feature-card"
            className="overflow-hidden rounded-[1.75rem] bg-[#f7f7f8] shadow-[0_1px_0_rgba(15,23,42,0.04)] ring-1 ring-black/[0.04]"
          >
            <div className="relative h-52 bg-[#071428] sm:h-60">
              <Image
                src="/assets/feeds-banner.jpeg"
                alt="Ofside Feeds, with a live match score and reactions"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover object-[18%_center]"
              />
            </div>
            <p className="px-5 py-4 text-lg font-semibold leading-snug tracking-tight text-gray-950">
              Match scores{" "}
              <span className="font-medium text-gray-400">your crew can react to.</span>
            </p>
          </article>

          <article
            data-reveal="feature-card"
            className="flex items-center justify-between gap-3 rounded-[1.75rem] bg-[#f7f7f8] px-5 py-6 shadow-[0_1px_0_rgba(15,23,42,0.04)] ring-1 ring-black/[0.04] sm:px-6"
          >
            <div>
              <p className="text-5xl font-semibold tracking-tight text-gray-950">#2</p>
              <p className="mt-2 max-w-[11rem] text-sm font-medium leading-5 text-gray-500">
                Tournament ranking, shared as a card.
              </p>
            </div>
            <div className="relative flex h-28 w-20 shrink-0 items-end justify-center">
              <div className="absolute bottom-6 h-16 w-16 rounded-full bg-[#FFF201]/80 blur-md" />
              <div className="relative flex h-[4.5rem] w-[4.5rem] flex-col items-center justify-center rounded-full bg-gradient-to-b from-[#ffe14a] to-[#f5c400] shadow-[0_12px_24px_rgba(202,138,4,0.35)]">
                <Trophy className="h-7 w-7 text-gray-950" strokeWidth={1.75} />
              </div>
            </div>
          </article>

          <article
            data-reveal="feature-card"
            className="relative min-h-56 overflow-hidden rounded-[1.75rem] shadow-[0_1px_0_rgba(15,23,42,0.04)] ring-1 ring-black/[0.04] lg:col-span-2"
          >
            <Image
              src="/assets/banner_1232_530.jpg"
              alt="A player smashing on a night court, with other games underway"
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover object-[72%_center]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
            <p className="absolute bottom-0 left-0 right-0 px-5 py-5 text-lg font-semibold leading-snug tracking-tight text-white sm:max-w-md sm:text-xl">
              Wins, losses and player performances,{" "}
              <span className="font-medium text-white/70">posted in one tap.</span>
            </p>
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
        <div className="relative">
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
            <h2
              className={`${newsreader.className} mt-4 text-[1.85rem] font-semibold leading-[1.05] tracking-tight text-white sm:text-4xl lg:text-[2.65rem]`}
            >
              A whole new ball game: amateur sport finally keeps the score
            </h2>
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
