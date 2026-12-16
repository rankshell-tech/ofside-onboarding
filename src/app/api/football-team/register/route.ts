import { after, NextRequest, NextResponse } from "next/server";
import { connectToDB } from "@/lib/mongo";
import FootballTeamRegistration from "@/models/FootballTeamRegistration";
import {
  getFootballTournamentBySlug,
  isRegistrationOpen,
  teamEntryFeeInr,
} from "@/lib/footballTournamentConfig";
import {
  EMAIL_RE,
  normalizeEmail,
  normalizeName,
  teamNameKey,
  validateSquad,
  type SquadInput,
} from "@/lib/footballTeamValidation";
import { generateOtp, hashOtp, OTP_RESEND_COOLDOWN_MS, OTP_TTL_MS } from "@/lib/otp";
import { sendTeamOtpEmail } from "@/lib/footballEmail";

function bad(message: string, status = 400, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ success: false, message, ...extra }, { status });
}

/** Logo must be one we issued an upload URL for (S3, team-logo folder). */
function isAllowedLogoUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    return (
      u.protocol === "https:" &&
      u.hostname.endsWith(".amazonaws.com") &&
      u.pathname.includes("/event-team-logos/")
    );
  } catch {
    return false;
  }
}

/**
 * POST /api/football-team/register
 * Validates the full team form, upserts a pending registration, emails a 6-digit OTP
 * to the manager. Calling again (same manager + team name) resends the code.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const tournament = getFootballTournamentBySlug(String(body?.eventSlug || "").trim());
    if (!tournament) return bad("Unknown tournament.");
    if (!isRegistrationOpen(tournament))
      return bad("Registrations for this tournament are closed.", 410);

    const teamName = normalizeName(body?.teamName);
    const teamEmailRaw = normalizeEmail(body?.teamEmail);
    const teamLogoUrl = String(body?.teamLogoUrl || "").trim();
    const managerName = normalizeName(body?.managerName);
    const managerEmail = normalizeEmail(body?.managerEmail);

    if (!teamName) return bad("Team name is required.");
    if (teamName.length > 60) return bad("Team name must be 60 characters or fewer.");
    if (teamEmailRaw && !EMAIL_RE.test(teamEmailRaw)) return bad("Team email is not valid.");
    if (!teamLogoUrl || !isAllowedLogoUrl(teamLogoUrl)) return bad("Please upload your team logo.");
    if (!managerName) return bad("Coach / manager name is required.");
    if (!EMAIL_RE.test(managerEmail)) return bad("A valid coach / manager email is required.");

    const { error: squadError, members } = validateSquad((body?.squad || {}) as SquadInput);
    if (squadError) return bad(squadError);

    if (!body?.acceptedTerms) return bad("Please accept the Terms & Conditions.");
    if (!body?.acknowledgedInclusions) return bad("Please review the inclusions.");
    if (!body?.acceptedDeclaration) return bad("Please accept the declaration.");

    await connectToDB();

    const nameKey = teamNameKey(teamName);
    const [paidCount, existing, takenName, takenPlayers] = await Promise.all([
      FootballTeamRegistration.countDocuments({
        eventSlug: tournament.slug,
        paymentStatus: "paid",
      }),
      FootballTeamRegistration.findOne({
        eventSlug: tournament.slug,
        managerEmail,
        teamNameKey: nameKey,
      }),
      FootballTeamRegistration.findOne({
        eventSlug: tournament.slug,
        teamNameKey: nameKey,
        paymentStatus: "paid",
      })
        .select({ managerEmail: 1 })
        .lean<{ managerEmail?: string }>(),
      FootballTeamRegistration.find({
        eventSlug: tournament.slug,
        paymentStatus: "paid",
        "squad.email": { $in: members.map((m) => m.email) },
      })
        .select({ teamName: 1, squad: 1 })
        .lean<{ teamName: string; squad: { email: string }[] }[]>(),
    ]);

    if (existing?.paymentStatus === "paid")
      return bad(`${existing.teamName} is already registered and paid.`, 409);
    if (takenName && takenName.managerEmail !== managerEmail)
      return bad("A team with this name is already registered. Please choose another name.", 409);

    // Same player can't be in two paid teams of the same tournament.
    for (const other of takenPlayers) {
      const otherEmails = new Set((other.squad || []).map((p) => p.email));
      const clash = members.find((m) => otherEmails.has(m.email));
      if (clash)
        return bad(
          `${clash.label} (${clash.email}) is already registered with ${other.teamName}. A player can represent only one team.`,
          409
        );
    }

    if (!existing && paidCount >= tournament.maxTeams)
      return bad(`All ${tournament.maxTeams} team slots are full.`, 410, { soldOut: true });

    if (existing?.lastOtpSentAt) {
      const elapsed = Date.now() - new Date(existing.lastOtpSentAt).getTime();
      if (elapsed < OTP_RESEND_COOLDOWN_MS)
        return bad("Please wait a few seconds before requesting another code.", 429, {
          retryInMs: OTP_RESEND_COOLDOWN_MS - elapsed,
        });
    }

    const amountInr = teamEntryFeeInr(tournament);
    const otp = generateOtp();
    const doc =
      existing ||
      new FootballTeamRegistration({
        eventSlug: tournament.slug,
        managerEmail,
        teamNameKey: nameKey,
      });

    doc.set({
      teamName,
      teamNameKey: nameKey,
      teamEmail: teamEmailRaw || null,
      teamLogoUrl,
      managerName,
      managerEmail,
      squad: members.map(({ slot, role, name, email }) => ({ slot, role, name, email })),
      acceptedTerms: true,
      acknowledgedInclusions: true,
      acceptedDeclaration: true,
      acceptedAt: new Date(),
      amountInr,
      currency: tournament.currency,
      otpHash: hashOtp(otp),
      otpExpiresAt: new Date(Date.now() + OTP_TTL_MS),
      otpAttempts: 0,
      lastOtpSentAt: new Date(),
      emailVerified: false,
      emailVerifiedAt: null,
      status: "pending",
    });
    await doc.save();

    after(async () => {
      try {
        await sendTeamOtpEmail({ to: managerEmail, otp, managerName, teamName, tournament });
      } catch (emailErr) {
        // eslint-disable-next-line no-console
        console.warn("[football-team/register] OTP email failed:", emailErr);
      }
    });

    return NextResponse.json({
      success: true,
      registrationId: String(doc._id),
      email: managerEmail,
      amountInr,
      message: "Verification code sent to the manager's email.",
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[football-team/register] error:", err);
    const e = err as { code?: number; message?: string };
    if (e?.code === 11000)
      return bad("This team is already registered by this manager. Please try again.", 409);
    if (String(e?.message || "").includes("MONGODB_URI"))
      return bad("Registration is temporarily unavailable. Please try again shortly.", 503);
    return bad("Could not start registration. Please try again.", 500);
  }
}
