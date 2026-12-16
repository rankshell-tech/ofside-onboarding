import { after, NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectToDB } from "@/lib/mongo";
import FootballTeamRegistration from "@/models/FootballTeamRegistration";
import { verifyPaymentSignature } from "@/lib/razorpay";
import { generateTicketCode } from "@/lib/ticket";
import { getFootballTournamentBySlug, SQUAD_SLOTS } from "@/lib/footballTournamentConfig";
import {
  sendTeamAdminNotificationEmail,
  sendTeamConfirmationEmail,
  type TeamConfirmationInput,
} from "@/lib/footballEmail";

function bad(message: string, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}

const SLOT_LABELS = new Map(SQUAD_SLOTS.map((s) => [s.key, s.label]));

/** POST /api/football-team/verify-payment — verifies Razorpay signature, issues the team code. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const registrationId = String(body?.registrationId || "").trim();
    const orderId = String(body?.razorpay_order_id || "").trim();
    const paymentId = String(body?.razorpay_payment_id || "").trim();
    const signature = String(body?.razorpay_signature || "").trim();

    if (!isValidObjectId(registrationId) || !orderId || !paymentId || !signature)
      return bad("Missing payment details.");

    await connectToDB();
    const doc = await FootballTeamRegistration.findById(registrationId);
    if (!doc) return bad("Registration not found.", 404);
    const tournament = getFootballTournamentBySlug(String(doc.eventSlug));
    if (!tournament) return bad("Unknown tournament.");

    if (doc.razorpayOrderId !== orderId) return bad("Order mismatch.");

    if (!verifyPaymentSignature({ orderId, paymentId, signature })) {
      if (doc.paymentStatus !== "paid") {
        doc.set({ paymentStatus: "failed" });
        await doc.save();
      }
      return bad("Payment verification failed.");
    }

    let registrationCode = doc.registrationCode ? String(doc.registrationCode) : "";
    if (!registrationCode) {
      for (let attempt = 0; attempt < 6; attempt++) {
        const candidate = `FT${generateTicketCode(6)}`;
        const clash = await FootballTeamRegistration.exists({ registrationCode: candidate });
        if (clash) continue;
        registrationCode = candidate;
        break;
      }
      if (!registrationCode) return bad("Could not issue registration code. Contact support.", 500);
    }

    doc.set({
      paymentStatus: "paid",
      status: "paid",
      razorpayPaymentId: paymentId,
      razorpaySignature: signature,
      paidAt: doc.paidAt || new Date(),
      registrationCode,
    });
    await doc.save();

    const registrationIdStr = String(doc._id);
    const emailInput: TeamConfirmationInput = {
      tournament,
      teamName: String(doc.teamName),
      teamEmail: doc.teamEmail ? String(doc.teamEmail) : null,
      teamLogoUrl: String(doc.teamLogoUrl),
      managerName: String(doc.managerName),
      managerEmail: String(doc.managerEmail),
      squad: (doc.squad || []).map((p: { slot: string; name: string; email: string }) => ({
        label: SLOT_LABELS.get(p.slot) || p.slot,
        name: p.name,
        email: p.email,
      })),
      amountInr: Number(doc.amountInr) || 0,
      registrationCode,
      razorpayPaymentId: paymentId,
      registrationId: registrationIdStr,
    };
    const sendConfirmation = !doc.confirmationEmailSentAt;
    const notifyAdmin = !doc.adminNotifyEmailSentAt;

    after(async () => {
      await Promise.all([
        (async () => {
          if (!sendConfirmation) return;
          try {
            await sendTeamConfirmationEmail(emailInput);
            await FootballTeamRegistration.updateOne(
              { _id: registrationIdStr, confirmationEmailSentAt: null },
              { $set: { confirmationEmailSentAt: new Date() } }
            );
          } catch (e) {
            // eslint-disable-next-line no-console
            console.warn("[football-team/verify-payment] confirmation email failed:", e);
          }
        })(),
        (async () => {
          if (!notifyAdmin) return;
          try {
            await sendTeamAdminNotificationEmail(emailInput);
            await FootballTeamRegistration.updateOne(
              { _id: registrationIdStr, adminNotifyEmailSentAt: null },
              { $set: { adminNotifyEmailSentAt: new Date() } }
            );
          } catch (e) {
            // eslint-disable-next-line no-console
            console.warn("[football-team/verify-payment] admin email failed:", e);
          }
        })(),
      ]);
    });

    return NextResponse.json({
      success: true,
      message: "Payment confirmed. Your team is registered!",
      registrationCode,
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.log("[football-team/verify-payment] error:", err);
    return bad("Could not confirm payment. Please contact support.", 500);
  }
}
