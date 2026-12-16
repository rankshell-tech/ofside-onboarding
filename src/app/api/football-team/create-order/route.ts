import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectToDB } from "@/lib/mongo";
import FootballTeamRegistration from "@/models/FootballTeamRegistration";
import {
  getFootballTournamentBySlug,
  isRegistrationOpen,
  teamEntryFeeInr,
} from "@/lib/footballTournamentConfig";
import { getRazorpay, publicRazorpayKeyId, razorpayConfigured } from "@/lib/razorpay";

function bad(message: string, status = 400, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ success: false, message, ...extra }, { status });
}

/** POST /api/football-team/create-order — Razorpay order for a verified team registration. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const registrationId = String(body?.registrationId || "").trim();
    if (!isValidObjectId(registrationId)) return bad("Missing registration.");
    if (!razorpayConfigured) return bad("Payments are not configured yet. Please try again later.", 503);

    await connectToDB();
    const doc = await FootballTeamRegistration.findById(registrationId);
    if (!doc) return bad("Registration not found.", 404);

    const tournament = getFootballTournamentBySlug(String(doc.eventSlug));
    if (!tournament) return bad("Unknown tournament.");
    if (!isRegistrationOpen(tournament)) return bad("Registrations for this tournament are closed.", 410);
    if (!doc.emailVerified) return bad("Please verify the manager's email first.", 403);
    if (doc.paymentStatus === "paid") return bad("This team is already registered and paid.", 409);

    const paidCount = await FootballTeamRegistration.countDocuments({
      eventSlug: tournament.slug,
      paymentStatus: "paid",
    });
    if (paidCount >= tournament.maxTeams)
      return bad(`All ${tournament.maxTeams} team slots are full.`, 410, { soldOut: true });

    const amountInr = teamEntryFeeInr(tournament);
    const amountPaise = Math.round(amountInr * 100);

    const order = await getRazorpay().orders.create({
      amount: amountPaise,
      currency: tournament.currency,
      receipt: `ftm_${String(doc._id).slice(-10)}`,
      notes: {
        eventSlug: tournament.slug,
        registrationId: String(doc._id),
        teamName: String(doc.teamName).slice(0, 60),
      },
    });

    doc.set({ amountInr, razorpayOrderId: order.id, paymentStatus: "created" });
    await doc.save();

    return NextResponse.json({
      success: true,
      orderId: order.id,
      amount: amountPaise,
      amountInr,
      currency: tournament.currency,
      keyId: publicRazorpayKeyId,
      prefill: { name: doc.managerName, email: doc.managerEmail },
      eventName: tournament.name,
      teamName: doc.teamName,
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.log("[football-team/create-order] error:", err);
    return bad("Could not start payment. Please try again.", 500);
  }
}
