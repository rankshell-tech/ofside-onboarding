"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { formatInr } from "@/lib/eventConfig";
import {
  STARTER_SLOTS,
  SUBSTITUTE_SLOTS,
  TEAM_LOGO_MAX_BYTES,
  TEAM_LOGO_MIME_TYPES,
  teamEntryFeeInr,
  type FootballTournamentConfig,
  type SquadSlot,
} from "@/lib/footballTournamentConfig";
import { EMAIL_RE, validateSquad, type SquadInput } from "@/lib/footballTeamValidation";

type Step =
  | "team"
  | "manager"
  | "players"
  | "subs"
  | "terms"
  | "inclusions"
  | "declaration"
  | "otp"
  | "pay"
  | "done";

const STEPS: Exclude<Step, "done">[] = [
  "team",
  "manager",
  "players",
  "subs",
  "terms",
  "inclusions",
  "declaration",
  "otp",
  "pay",
];

const STEP_LABELS: Record<Exclude<Step, "done">, string> = {
  team: "Team",
  manager: "Coach / Manager",
  players: "Starting XI",
  subs: "Substitutes",
  terms: "Terms & Conditions",
  inclusions: "Inclusions",
  declaration: "Declaration",
  otp: "Verify email",
  pay: "Payment",
};

/* ---------------- Razorpay (same loader pattern as SESSIONS) ---------------- */

type RazorpayResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};
type RazorpayCtor = new (options: Record<string, unknown>) => { open: () => void };
const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

function getRazorpayCtor(): RazorpayCtor | undefined {
  return (window as unknown as { Razorpay?: RazorpayCtor }).Razorpay;
}

let razorpayScriptPromise: Promise<boolean> | null = null;
function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (getRazorpayCtor()) return Promise.resolve(true);
  if (razorpayScriptPromise) return razorpayScriptPromise;
  razorpayScriptPromise = new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${CHECKOUT_SRC}"]`);
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", () => resolve(true));
    script.addEventListener("error", () => {
      razorpayScriptPromise = null;
      resolve(false);
    });
    if (!existing) {
      script.src = CHECKOUT_SRC;
      script.async = true;
      document.body.appendChild(script);
    }
  });
  return razorpayScriptPromise;
}

/* ---------------- UI bits ---------------- */

const fieldCls =
  "w-full rounded-xl border-2 border-[#e2e2e2] bg-white px-3.5 py-3 text-[15px] font-medium text-[#1c1c1c] outline-none transition placeholder:font-normal placeholder:text-[#9a9a9a] focus:border-[#1c1c1c] focus:shadow-[0_0_0_3px_rgba(255,242,1,0.55)]";
const btnPrimary =
  "w-full rounded-xl bg-[#1c1c1c] py-3 text-[14px] font-bold text-white shadow-[0_3px_0_#000] transition hover:bg-black active:translate-y-px active:shadow-none disabled:opacity-60";
const btnGhost =
  "rounded-xl border-2 border-[#d9d9d9] bg-white px-4 py-3 text-[14px] font-semibold text-[#1c1c1c] hover:border-[#1c1c1c]";

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#1c1c1c]">
      <span className="text-[#b5a800]">/</span> {children}
    </p>
  );
}

function FieldLabel({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <span className="text-[12px] font-semibold text-[#444]">{children}</span>
      {hint ? <span className="text-[11px] text-[#999]">{hint}</span> : null}
    </div>
  );
}

function PersonRow({
  slot,
  index,
  value,
  onChange,
}: {
  slot: SquadSlot;
  index: number;
  value: { name: string; email: string };
  onChange: (v: { name: string; email: string }) => void;
}) {
  const badge =
    slot.role === "captain" ? "C" : slot.role === "goalkeeper" ? "GK" : String(index + 1);
  return (
    <div className="rounded-xl border border-[#ececec] bg-[#fafafa] p-2.5">
      <div className="mb-2 flex items-center gap-2">
        <span
          className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[10px] font-black ${
            slot.role === "captain" || slot.role === "goalkeeper"
              ? "bg-[#FFF201] text-[#1c1c1c]"
              : "bg-[#1c1c1c] text-white"
          }`}
        >
          {badge}
        </span>
        <span className="text-[12px] font-bold text-[#1c1c1c]">
          {slot.label} full name &amp; email <span className="text-red-600">*</span>
        </span>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <input
          className={`${fieldCls} py-2.5 text-[14px]`}
          placeholder="Full name"
          value={value.name}
          onChange={(e) => onChange({ ...value, name: e.target.value })}
          aria-label={`${slot.label} full name`}
          autoComplete="off"
        />
        <input
          className={`${fieldCls} py-2.5 text-[14px]`}
          type="email"
          inputMode="email"
          placeholder="Email"
          value={value.email}
          onChange={(e) => onChange({ ...value, email: e.target.value })}
          aria-label={`${slot.label} email`}
          autoComplete="off"
        />
      </div>
    </div>
  );
}

function CheckCard({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label
      className={`flex cursor-pointer gap-3 rounded-xl border-2 px-3.5 py-3 transition ${
        checked ? "border-[#1c1c1c] bg-[#fffde0]" : "border-[#e2e2e2] bg-white hover:border-[#1c1c1c]"
      }`}
    >
      <input
        type="checkbox"
        className="mt-0.5 h-4 w-4 shrink-0 accent-[#1c1c1c]"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="text-[13px] font-medium leading-snug text-[#333]">{children}</span>
    </label>
  );
}

/* ---------------- Draft persistence (long form — survive refresh) ---------------- */

type Draft = {
  teamName: string;
  teamEmail: string;
  teamLogoUrl: string;
  managerName: string;
  managerEmail: string;
  squad: SquadInput;
};

const emptySquad = (): SquadInput =>
  Object.fromEntries(
    [...STARTER_SLOTS, ...SUBSTITUTE_SLOTS].map((s) => [s.key, { name: "", email: "" }])
  );

function draftKey(slug: string) {
  return `ofside-football-team-draft:${slug}`;
}

/* ---------------- Main form ---------------- */

export default function TeamRegistrationForm({
  tournament,
  slotsFull = false,
}: {
  tournament: FootballTournamentConfig;
  slotsFull?: boolean;
}) {
  const [step, setStep] = useState<Step>("team");
  const [teamName, setTeamName] = useState("");
  const [teamEmail, setTeamEmail] = useState("");
  const [teamLogoUrl, setTeamLogoUrl] = useState("");
  const [logoUploading, setLogoUploading] = useState(false);
  const [managerName, setManagerName] = useState("");
  const [managerEmail, setManagerEmail] = useState("");
  const [squad, setSquad] = useState<SquadInput>(emptySquad);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acknowledgedInclusions, setAcknowledgedInclusions] = useState(false);
  const [acceptedDeclaration, setAcceptedDeclaration] = useState(false);
  const [otp, setOtp] = useState("");
  const [registrationId, setRegistrationId] = useState("");
  const [registrationCode, setRegistrationCode] = useState("");
  const [full, setFull] = useState(slotsFull);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const topRef = useRef<HTMLDivElement>(null);
  const draftLoaded = useRef(false);
  const payAutoStarted = useRef(false);

  const amountInr = teamEntryFeeInr(tournament);

  useEffect(() => setFull(slotsFull), [slotsFull]);
  useEffect(() => {
    void loadRazorpayScript();
  }, []);

  // Restore draft once.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(draftKey(tournament.slug));
      if (raw) {
        const d = JSON.parse(raw) as Partial<Draft>;
        if (d.teamName) setTeamName(d.teamName);
        if (d.teamEmail) setTeamEmail(d.teamEmail);
        if (d.teamLogoUrl) setTeamLogoUrl(d.teamLogoUrl);
        if (d.managerName) setManagerName(d.managerName);
        if (d.managerEmail) setManagerEmail(d.managerEmail);
        if (d.squad) setSquad({ ...emptySquad(), ...d.squad });
      }
    } catch {
      /* ignore bad drafts */
    }
    draftLoaded.current = true;
  }, [tournament.slug]);

  // Save draft while filling in.
  useEffect(() => {
    if (!draftLoaded.current || step === "done") return;
    const d: Draft = { teamName, teamEmail, teamLogoUrl, managerName, managerEmail, squad };
    try {
      window.localStorage.setItem(draftKey(tournament.slug), JSON.stringify(d));
    } catch {
      /* storage full / private mode */
    }
  }, [teamName, teamEmail, teamLogoUrl, managerName, managerEmail, squad, step, tournament.slug]);

  const goTo = useCallback((next: Step) => {
    setError("");
    setStep(next);
    requestAnimationFrame(() =>
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    );
  }, []);

  const setSlot = useCallback((key: string, v: { name: string; email: string }) => {
    setSquad((prev) => ({ ...prev, [key]: v }));
  }, []);

  const uploadLogo = useCallback(async (file: File) => {
    setError("");
    if (!(TEAM_LOGO_MIME_TYPES as readonly string[]).includes(file.type))
      return setError("Team logo must be a JPG, PNG or WebP image.");
    if (file.size > TEAM_LOGO_MAX_BYTES) return setError("Team logo must be 10 MB or smaller.");
    setLogoUploading(true);
    try {
      const res = await fetch("/api/football-team/logo-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: file.name || "team-logo", fileType: file.type }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success || !data?.data?.uploadUrl)
        throw new Error(data?.message || "Could not prepare logo upload.");
      const put = await fetch(data.data.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!put.ok) throw new Error("Logo upload failed. Please try again.");
      setTeamLogoUrl(String(data.data.publicUrl));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Logo upload failed.");
    } finally {
      setLogoUploading(false);
    }
  }, []);

  const payload = useCallback(
    () => ({
      eventSlug: tournament.slug,
      teamName,
      teamEmail,
      teamLogoUrl,
      managerName,
      managerEmail,
      squad,
      acceptedTerms,
      acknowledgedInclusions,
      acceptedDeclaration,
    }),
    [
      tournament.slug,
      teamName,
      teamEmail,
      teamLogoUrl,
      managerName,
      managerEmail,
      squad,
      acceptedTerms,
      acknowledgedInclusions,
      acceptedDeclaration,
    ]
  );

  const sendCode = useCallback(
    async (advance: boolean) => {
      setError("");
      setLoading(true);
      try {
        const res = await fetch("/api/football-team/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload()),
        });
        const data = await res.json().catch(() => null);
        if (!data) throw new Error(`Could not start registration (${res.status}).`);
        if (data.soldOut) setFull(true);
        if (!res.ok || !data.success) throw new Error(data.message || "Something went wrong.");
        setRegistrationId(String(data.registrationId));
        if (advance) goTo("otp");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    },
    [payload, goTo]
  );

  const verifyOtp = useCallback(async () => {
    setError("");
    if (!/^\d{6}$/.test(otp.trim())) return setError("Enter the 6-digit code from the email.");
    setLoading(true);
    try {
      const res = await fetch("/api/football-team/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationId, otp: otp.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || "Verification failed.");
      goTo("pay");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Verification failed.");
    } finally {
      setLoading(false);
    }
  }, [otp, registrationId, goTo]);

  const pay = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const [orderRes, ok] = await Promise.all([
        fetch("/api/football-team/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ registrationId }),
        }),
        loadRazorpayScript(),
      ]);
      const order = await orderRes.json().catch(() => ({}));
      if (order?.soldOut) setFull(true);
      if (!orderRes.ok || !order.success) throw new Error(order.message || "Could not start payment.");
      const Razorpay = getRazorpayCtor();
      if (!ok || !Razorpay) throw new Error("Could not load payment gateway. Check your connection.");

      const rzp = new Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: order.eventName,
        description: `Team entry · ${order.teamName}`,
        order_id: order.orderId,
        prefill: order.prefill,
        theme: { color: "#1c1c1c" },
        handler: async (r: RazorpayResponse) => {
          setLoading(true);
          try {
            const verifyRes = await fetch("/api/football-team/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ registrationId, ...r }),
            });
            const verify = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok || !verify.success)
              throw new Error(verify.message || "Payment verification failed.");
            setRegistrationCode(String(verify.registrationCode || ""));
            try {
              window.localStorage.removeItem(draftKey(tournament.slug));
            } catch {
              /* ignore */
            }
            goTo("done");
          } catch (e) {
            setError(e instanceof Error ? e.message : "Payment verification failed.");
          } finally {
            setLoading(false);
          }
        },
        modal: { ondismiss: () => setLoading(false) },
      });
      rzp.open();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start payment.");
      setLoading(false);
    }
  }, [registrationId, goTo, tournament.slug]);

  useEffect(() => {
    if (step !== "pay") {
      payAutoStarted.current = false;
      return;
    }
    if (payAutoStarted.current || !registrationId) return;
    payAutoStarted.current = true;
    void pay();
  }, [step, registrationId, pay]);

  /* ---------- per-step validation ---------- */

  const next = useCallback(() => {
    setError("");
    switch (step) {
      case "team": {
        if (!teamName.trim()) return setError("Please enter your team name.");
        if (teamEmail.trim() && !EMAIL_RE.test(teamEmail.trim()))
          return setError("Team email doesn't look right (or leave it blank).");
        if (logoUploading) return setError("Please wait for the logo to finish uploading.");
        if (!teamLogoUrl) return setError("Please upload your team image / logo.");
        return goTo("manager");
      }
      case "manager": {
        if (!managerName.trim()) return setError("Please enter the coach / manager's name.");
        if (!EMAIL_RE.test(managerEmail.trim()))
          return setError("Please enter a valid coach / manager email.");
        return goTo("players");
      }
      case "players": {
        const { error: e } = validateSquad(squad, STARTER_SLOTS);
        if (e) return setError(e);
        return goTo("subs");
      }
      case "subs": {
        const { error: e } = validateSquad(squad);
        if (e) return setError(e);
        return goTo("terms");
      }
      case "terms":
        if (!acceptedTerms) return setError("Please accept the Terms & Conditions to continue.");
        return goTo("inclusions");
      case "inclusions":
        if (!acknowledgedInclusions) return setError("Please confirm you've read the inclusions.");
        return goTo("declaration");
      case "declaration":
        if (!acceptedDeclaration) return setError("Please accept the declaration to continue.");
        return void sendCode(true);
      default:
        return;
    }
  }, [
    step,
    teamName,
    teamEmail,
    teamLogoUrl,
    logoUploading,
    managerName,
    managerEmail,
    squad,
    acceptedTerms,
    acknowledgedInclusions,
    acceptedDeclaration,
    goTo,
    sendCode,
  ]);

  const back = useCallback(() => {
    const i = STEPS.indexOf(step as Exclude<Step, "done">);
    if (i > 0) goTo(STEPS[i - 1]!);
  }, [step, goTo]);

  const filledPlayers = useMemo(
    () =>
      [...STARTER_SLOTS, ...SUBSTITUTE_SLOTS].filter(
        (s) => squad[s.key]?.name.trim() && EMAIL_RE.test(squad[s.key]?.email.trim() ?? "")
      ).length,
    [squad]
  );

  /* ---------- closed states ---------- */

  if (step !== "done" && (full || !tournament.registrationOpen || tournament.completed)) {
    return (
      <div className="rounded-2xl border border-[#e8e8e8] bg-white p-5 text-center shadow-[0_8px_30px_-12px_rgba(0,0,0,0.08)]">
        <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#999]">
          {tournament.completed ? "Tournament completed" : "Registrations closed"}
        </p>
        <h3 className="mt-2 text-lg font-bold text-[#1c1c1c]">
          {full ? `All ${tournament.maxTeams} team slots are full` : "Registrations are closed"}
        </h3>
        <p className="mt-2 text-[13px] text-[#666]">
          Questions? Write to{" "}
          <a className="font-semibold underline" href={`mailto:${tournament.supportEmail}`}>
            {tournament.supportEmail}
          </a>
          .
        </p>
      </div>
    );
  }

  const stepIndex = step === "done" ? STEPS.length - 1 : STEPS.indexOf(step);
  const primaryNextLabel: Partial<Record<Step, string>> = {
    team: "Next · Coach / Manager",
    manager: "Next · Starting XI",
    players: "Next · Substitutes",
    subs: "Next · Terms",
    terms: "Next · Inclusions",
    inclusions: "Next · Declaration",
    declaration: loading ? "Sending code…" : "Verify email",
  };

  return (
    <div
      ref={topRef}
      className="scroll-mt-24 rounded-2xl border border-[#e8e8e8] bg-white p-4 text-[#1c1c1c] shadow-[0_12px_40px_-16px_rgba(0,0,0,0.18)] sm:p-5"
    >
      {/* header */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-bold tracking-tight">Team registration</h3>
          <p className="text-xs text-[#888]">
            {tournament.startersCount} players + {tournament.substitutesCount} subs + manager
          </p>
        </div>
        <div className="shrink-0 rounded-xl bg-[#1c1c1c] px-3 py-2 text-right text-white">
          <p className="text-[10px] font-bold uppercase tracking-wide text-[#FFF201]">Team entry</p>
          <p className="text-base font-bold leading-none">₹{formatInr(amountInr)}</p>
        </div>
      </div>

      {/* progress */}
      {step !== "done" ? (
        <div className="mb-4">
          <div className="mb-2 flex items-center justify-between text-[12px]">
            <span className="font-semibold">{STEP_LABELS[step as Exclude<Step, "done">]}</span>
            <span className="tabular-nums text-[#888]">
              Step {stepIndex + 1}/{STEPS.length}
            </span>
          </div>
          <div className="flex gap-1">
            {STEPS.map((s, i) => (
              <span
                key={s}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  i <= stepIndex ? "bg-[#1c1c1c]" : "bg-[#ececec]"
                }`}
              />
            ))}
          </div>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700"
        >
          {error}
        </div>
      ) : null}

      {/* ---------- 1. Team ---------- */}
      {step === "team" && (
        <div className="flex flex-col gap-3.5">
          <SectionLabel>Team</SectionLabel>
          <div>
            <FieldLabel>
              Team name <span className="text-red-600">*</span>
            </FieldLabel>
            <input
              className={fieldCls}
              placeholder="e.g. Saket Strikers FC"
              value={teamName}
              maxLength={60}
              onChange={(e) => setTeamName(e.target.value)}
              autoComplete="organization"
            />
          </div>
          <div>
            <FieldLabel hint="Optional">Team email</FieldLabel>
            <input
              className={fieldCls}
              type="email"
              inputMode="email"
              placeholder="team@example.com"
              value={teamEmail}
              onChange={(e) => setTeamEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
          <div>
            <FieldLabel hint="JPG, PNG or WebP · max 10 MB">
              Team image / logo <span className="text-red-600">*</span>
            </FieldLabel>
            <label
              className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed px-3.5 py-3 transition ${
                teamLogoUrl ? "border-[#1c1c1c] bg-[#fffde0]" : "border-[#d9d9d9] hover:border-[#1c1c1c]"
              }`}
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f2f2f2]">
                {teamLogoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={teamLogoUrl} alt="Team logo" className="h-full w-full object-cover" />
                ) : (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M12 16V4M6 10l6-6 6 6M4 20h16" />
                  </svg>
                )}
              </span>
              <span className="min-w-0 text-[13px] leading-snug">
                <span className="block font-semibold">
                  {logoUploading ? "Uploading…" : teamLogoUrl ? "Logo uploaded · tap to change" : "Upload 1 image"}
                </span>
                <span className="text-[#888]">Used on fixtures, points table and match cards.</span>
              </span>
              <input
                type="file"
                accept={TEAM_LOGO_MIME_TYPES.join(",")}
                className="sr-only"
                disabled={logoUploading}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) void uploadLogo(f);
                }}
              />
            </label>
          </div>
        </div>
      )}

      {/* ---------- 2. Manager ---------- */}
      {step === "manager" && (
        <div className="flex flex-col gap-3.5">
          <SectionLabel>Team admin / Manager / Coach</SectionLabel>
          <div>
            <FieldLabel>
              Coach / manager full name <span className="text-red-600">*</span>
            </FieldLabel>
            <input
              className={fieldCls}
              placeholder="Full name"
              value={managerName}
              onChange={(e) => setManagerName(e.target.value)}
              autoComplete="name"
            />
          </div>
          <div>
            <FieldLabel>
              Coach / manager email <span className="text-red-600">*</span>
            </FieldLabel>
            <input
              className={fieldCls}
              type="email"
              inputMode="email"
              placeholder="manager@example.com"
              value={managerEmail}
              onChange={(e) => setManagerEmail(e.target.value)}
              autoComplete="email"
            />
            <p className="mt-1.5 text-[12px] text-[#888]">
              We&apos;ll send a verification code and the team confirmation here.
            </p>
          </div>
        </div>
      )}

      {/* ---------- 3. Starting XI ---------- */}
      {step === "players" && (
        <div className="flex flex-col gap-2.5">
          <SectionLabel>Squad · {STARTER_SLOTS.length} players</SectionLabel>
          <p className="text-[12px] text-[#888]">
            Each player needs their own email — it&apos;s how their stats are tracked on Ofside.
          </p>
          {STARTER_SLOTS.map((slot, i) => (
            <PersonRow
              key={slot.key}
              slot={slot}
              index={i}
              value={squad[slot.key] ?? { name: "", email: "" }}
              onChange={(v) => setSlot(slot.key, v)}
            />
          ))}
        </div>
      )}

      {/* ---------- 4. Subs ---------- */}
      {step === "subs" && (
        <div className="flex flex-col gap-2.5">
          <SectionLabel>Substitutes · {SUBSTITUTE_SLOTS.length} players</SectionLabel>
          {SUBSTITUTE_SLOTS.map((slot, i) => (
            <PersonRow
              key={slot.key}
              slot={slot}
              index={i}
              value={squad[slot.key] ?? { name: "", email: "" }}
              onChange={(v) => setSlot(slot.key, v)}
            />
          ))}
        </div>
      )}

      {/* ---------- 5. Terms ---------- */}
      {step === "terms" && (
        <div className="flex flex-col gap-3">
          <SectionLabel>Terms &amp; Conditions</SectionLabel>
          <div className="max-h-[320px] space-y-3 overflow-y-auto rounded-xl border border-[#ececec] bg-[#fafafa] p-3.5 text-[13px] leading-relaxed text-[#444]">
            {tournament.terms.map((t, i) => (
              <div key={t.title}>
                <p className="font-bold text-[#1c1c1c]">
                  {i + 1}. {t.title}
                </p>
                <p className="mt-0.5">{t.body}</p>
              </div>
            ))}
          </div>
          <CheckCard checked={acceptedTerms} onChange={setAcceptedTerms}>
            I have read and agree to the Terms &amp; Conditions on behalf of my team.
          </CheckCard>
        </div>
      )}

      {/* ---------- 6. Inclusions ---------- */}
      {step === "inclusions" && (
        <div className="flex flex-col gap-3">
          <SectionLabel>What&apos;s included</SectionLabel>
          <ul className="space-y-2 rounded-xl border border-[#ececec] bg-[#fafafa] p-3.5">
            {tournament.inclusions.map((item) => (
              <li key={item} className="flex gap-2.5 text-[13px] leading-snug text-[#333]">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#FFF201] text-[10px] font-black">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
          <CheckCard checked={acknowledgedInclusions} onChange={setAcknowledgedInclusions}>
            I understand what is included with our team entry.
          </CheckCard>
        </div>
      )}

      {/* ---------- 7. Declaration ---------- */}
      {step === "declaration" && (
        <div className="flex flex-col gap-3">
          <SectionLabel>Declaration</SectionLabel>
          <div className="rounded-xl border border-[#ececec] bg-[#fafafa] p-3.5 text-[13px] leading-relaxed text-[#444]">
            <p className="mb-2 font-semibold text-[#1c1c1c]">
              I, {managerName.trim() || "the team manager"}, on behalf of{" "}
              {teamName.trim() || "my team"}, declare that:
            </p>
            <ol className="list-decimal space-y-1.5 pl-4">
              {tournament.declaration.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ol>
          </div>
          <div className="rounded-xl border border-[#ececec] p-3 text-[12px] text-[#666]">
            <p className="font-semibold text-[#1c1c1c]">Summary</p>
            <p className="mt-1">
              {teamName} · Manager {managerName} ({managerEmail}) · {filledPlayers}/
              {tournament.playersPerTeam} players
            </p>
          </div>
          <CheckCard checked={acceptedDeclaration} onChange={setAcceptedDeclaration}>
            I confirm the above declaration is true and accept it on behalf of all listed players.
          </CheckCard>
        </div>
      )}

      {/* ---------- 8. OTP ---------- */}
      {step === "otp" && (
        <div className="flex flex-col gap-4">
          <SectionLabel>Verify manager email</SectionLabel>
          <p className="text-[13px] text-[#666]">
            Enter the 6-digit code sent to{" "}
            <span className="font-semibold text-[#1c1c1c]">{managerEmail}</span>
          </p>
          <input
            className={`${fieldCls} text-center text-2xl font-bold tracking-[0.4em]`}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="••••••"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
          />
          <button type="button" onClick={verifyOtp} disabled={loading} className={btnPrimary}>
            {loading ? "Verifying…" : "Confirm & continue to payment"}
          </button>
          <div className="flex items-center justify-between text-[12px]">
            <button type="button" onClick={() => goTo("declaration")} className="font-semibold text-[#888] hover:text-[#1c1c1c]">
              ← Edit details
            </button>
            <button
              type="button"
              onClick={() => void sendCode(false)}
              disabled={loading}
              className="font-semibold text-[#1c1c1c] underline underline-offset-2 disabled:opacity-50"
            >
              Resend code
            </button>
          </div>
        </div>
      )}

      {/* ---------- 9. Pay ---------- */}
      {step === "pay" && (
        <div className="flex flex-col gap-4 py-1 text-center">
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[13px] font-semibold text-emerald-800">
            ✓ Email verified
          </p>
          <div className="rounded-xl border border-[#ececec] p-3 text-left text-[13px]">
            <div className="flex justify-between">
              <span className="text-[#666]">Team entry · {teamName}</span>
              <span className="font-bold">₹{formatInr(amountInr)}</span>
            </div>
          </div>
          <p className="text-[13px] text-[#888]">{loading ? "Opening Razorpay…" : "Complete payment to register your team."}</p>
          {!loading ? (
            <button type="button" onClick={pay} className={btnPrimary}>
              Pay ₹{formatInr(amountInr)}
            </button>
          ) : null}
          <p className="text-[11px] text-[#aaa]">Secured by Razorpay</p>
        </div>
      )}

      {/* ---------- 10. Done ---------- */}
      {step === "done" && (
        <div className="py-1 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-[#FFF201] text-2xl">
            {teamLogoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={teamLogoUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              "✓"
            )}
          </div>
          <p className="mt-3 text-[11px] font-black uppercase tracking-[0.14em] text-[#b5a800]">
            Team registered
          </p>
          <h3 className="mt-1 text-xl font-bold">{teamName} is in!</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#666]">
            Confirmation sent to {managerEmail}
            {teamEmail.trim() ? ` and ${teamEmail.trim()}` : ""}. Fixtures and venue details will
            follow on email.
          </p>
          {registrationCode ? (
            <div className="mx-auto mt-4 max-w-xs rounded-xl border border-dashed border-[#e6d800] bg-[#fffde6] px-3 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#777]">
                Registration code
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tracking-[0.16em]">{registrationCode}</p>
            </div>
          ) : null}
          <p className="mt-4 text-[12px] text-[#888]">
            Players can sign in to the Ofside app with the same email to follow live scores and
            their stats.
          </p>
        </div>
      )}

      {/* footer nav for form steps */}
      {(["team", "manager", "players", "subs", "terms", "inclusions", "declaration"] as Step[]).includes(step) ? (
        <div className="mt-4 flex gap-2">
          {step !== "team" ? (
            <button type="button" onClick={back} className={btnGhost} disabled={loading}>
              Back
            </button>
          ) : null}
          <button
            type="button"
            onClick={next}
            disabled={loading || logoUploading}
            className={`flex-1 ${btnPrimary}`}
          >
            {primaryNextLabel[step]}
          </button>
        </div>
      ) : null}
    </div>
  );
}
