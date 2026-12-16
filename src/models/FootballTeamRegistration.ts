import mongoose, { Schema, models } from "mongoose";

/**
 * Football tournament team registration.
 * Shared with ofside-app-backend (same Mongo collection "footballteamregistrations").
 * Website owns registration/checkout; backend owns staff listing.
 */

const REGISTRATION_STATUSES = ["pending", "verified", "paid"] as const;
const PAYMENT_STATUSES = ["unpaid", "created", "paid", "failed"] as const;
const SQUAD_ROLES = ["captain", "goalkeeper", "player", "substitute"] as const;

const squadMemberSchema = new Schema(
  {
    slot: { type: String, required: true },
    role: { type: String, enum: SQUAD_ROLES, required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
  },
  { _id: false }
);

const footballTeamRegistrationSchema = new Schema(
  {
    eventSlug: { type: String, required: true, index: true },

    teamName: { type: String, required: true, trim: true },
    /** Lower-cased, collapsed whitespace — used for uniqueness checks. */
    teamNameKey: { type: String, required: true, index: true },
    teamEmail: { type: String, trim: true, lowercase: true, default: null },
    teamLogoUrl: { type: String, required: true, trim: true },

    managerName: { type: String, required: true, trim: true },
    managerEmail: { type: String, required: true, trim: true, lowercase: true, index: true },

    /** 11 starters (captain, goalkeeper, player3–player11) + 5 substitutes, in form order. */
    squad: { type: [squadMemberSchema], default: [] },

    acceptedTerms: { type: Boolean, default: false },
    acknowledgedInclusions: { type: Boolean, default: false },
    acceptedDeclaration: { type: Boolean, default: false },
    acceptedAt: { type: Date, default: null },

    // Manager email OTP verification.
    otpHash: { type: String, default: null },
    otpExpiresAt: { type: Date, default: null },
    otpAttempts: { type: Number, default: 0 },
    lastOtpSentAt: { type: Date, default: null },
    emailVerified: { type: Boolean, default: false },
    emailVerifiedAt: { type: Date, default: null },

    amountInr: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: "unpaid" },
    razorpayOrderId: { type: String, default: null, index: true },
    razorpayPaymentId: { type: String, default: null },
    razorpaySignature: { type: String, default: null },
    paidAt: { type: Date, default: null },

    /** Issued after payment only (leave unset until then — partial unique index). */
    registrationCode: { type: String },

    confirmationEmailSentAt: { type: Date, default: null },
    adminNotifyEmailSentAt: { type: Date, default: null },

    status: { type: String, enum: REGISTRATION_STATUSES, default: "pending" },
  },
  { timestamps: true }
);

footballTeamRegistrationSchema.index(
  { eventSlug: 1, managerEmail: 1, teamNameKey: 1 },
  { unique: true }
);
footballTeamRegistrationSchema.index({ eventSlug: 1, paymentStatus: 1 });
footballTeamRegistrationSchema.index({ eventSlug: 1, "squad.email": 1 });
footballTeamRegistrationSchema.index(
  { registrationCode: 1 },
  {
    unique: true,
    name: "registrationCode_1_partial",
    partialFilterExpression: { registrationCode: { $type: "string" } },
  }
);

export default models.FootballTeamRegistration ||
  mongoose.model("FootballTeamRegistration", footballTeamRegistrationSchema);
