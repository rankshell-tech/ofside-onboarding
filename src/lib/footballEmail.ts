import { escapeAttr, escapeHtml, sendHtmlEmail } from "./email";
import { formatInr } from "./eventConfig";
import type { FootballTournamentConfig } from "./footballTournamentConfig";

const ADMIN_NOTIFY_EMAIL =
  process.env.EVENT_ADMIN_EMAIL?.trim() || "tech.rankshell@gmail.com";

export async function sendTeamOtpEmail(opts: {
  to: string;
  otp: string;
  managerName: string;
  teamName: string;
  tournament: FootballTournamentConfig;
}): Promise<void> {
  const { tournament: t } = opts;
  const html = `
  <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;background:#0a0a0a;color:#fff;border-radius:16px">
    <p style="text-transform:uppercase;letter-spacing:.2em;font-size:11px;color:#FFF201;margin:0 0 8px">${escapeHtml(t.seriesName)}</p>
    <h1 style="font-size:22px;margin:0 0 4px">Verify your email</h1>
    <p style="color:#cfcfcf;font-size:14px;margin:0 0 20px">Hi ${escapeHtml(opts.managerName || "there")}, use the code below to confirm <strong>${escapeHtml(opts.teamName)}</strong>'s registration for <strong>${escapeHtml(t.name)}</strong>.</p>
    <div style="font-size:34px;font-weight:800;letter-spacing:10px;background:#FFF201;color:#0a0a0a;text-align:center;padding:16px;border-radius:12px">${escapeHtml(opts.otp)}</div>
    <p style="color:#9a9a9a;font-size:12px;margin:20px 0 0">This code expires in 10 minutes. If you didn't request it, you can ignore this email.</p>
  </div>`;

  await sendHtmlEmail({
    to: opts.to,
    subject: `${opts.otp} is your ${t.name} verification code`,
    html,
    context: "football-otp",
  });
}

type SquadRow = { label: string; name: string; email: string };

function squadTable(rows: SquadRow[]): string {
  return rows
    .map(
      (r) =>
        `<tr><td style="padding:5px 8px 5px 0;color:#888;white-space:nowrap;vertical-align:top">${escapeHtml(r.label)}</td><td style="padding:5px 0">${escapeHtml(r.name)}<br/><span style="color:#888;font-size:12px">${escapeHtml(r.email)}</span></td></tr>`
    )
    .join("");
}

export type TeamConfirmationInput = {
  tournament: FootballTournamentConfig;
  teamName: string;
  teamEmail?: string | null;
  teamLogoUrl: string;
  managerName: string;
  managerEmail: string;
  squad: SquadRow[];
  amountInr: number;
  registrationCode: string;
  razorpayPaymentId?: string | null;
  registrationId: string;
};

/** Confirmation to the manager (+ team email) after a successful payment. */
export async function sendTeamConfirmationEmail(input: TeamConfirmationInput): Promise<void> {
  const t = input.tournament;
  const recipients = [input.managerEmail, input.teamEmail]
    .map((e) => String(e || "").trim().toLowerCase())
    .filter((e, i, arr) => e.includes("@") && arr.indexOf(e) === i);
  if (!recipients.length) return;

  const html = `
  <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#f3f3f3;color:#1c1c1c">
    <div style="background:#0b0b0d;color:#fff;border-radius:16px 16px 0 0;padding:20px 22px">
      <p style="text-transform:uppercase;letter-spacing:.14em;font-size:11px;color:#FFF201;margin:0">${escapeHtml(t.seriesName)}</p>
      <h1 style="font-size:22px;margin:8px 0 0;line-height:1.25">Team registered</h1>
      <p style="margin:10px 0 0;opacity:.85;font-size:14px">${escapeHtml(t.date)} · ${escapeHtml(t.venueName)}</p>
    </div>
    <div style="background:#fff;border:1px solid #e5e5e5;border-top:0;border-radius:0 0 16px 16px;padding:22px">
      <p style="margin:0 0 14px;font-size:15px;line-height:1.5">
        Hi ${escapeHtml(input.managerName)}, <strong>${escapeHtml(input.teamName)}</strong> is registered for
        <strong>${escapeHtml(t.name)}</strong>.
      </p>
      <div style="text-align:center;background:#fffde6;border:1px dashed #e6d800;border-radius:14px;padding:16px;margin:0 0 18px">
        <p style="margin:0;font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#777">Registration code</p>
        <p style="margin:8px 0 0;font-family:ui-monospace,Menlo,monospace;font-size:26px;font-weight:800;letter-spacing:.16em">${escapeHtml(input.registrationCode)}</p>
        <p style="margin:8px 0 0;font-size:12px;color:#666">Paid ₹${formatInr(Number(input.amountInr) || 0)}</p>
      </div>
      <p style="margin:0 0 6px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#888">Squad</p>
      <table style="width:100%;border-collapse:collapse;font-size:13px;line-height:1.4">${squadTable(input.squad)}</table>
      <p style="margin:18px 0 0;font-size:12px;line-height:1.5;color:#888">
        Fixtures, timings and venue details will be shared on this email. Players can sign in to the Ofside app with the same email to see their live stats.
        Questions? Write to <a href="mailto:${escapeAttr(t.supportEmail)}">${escapeHtml(t.supportEmail)}</a>.
      </p>
    </div>
  </div>`;

  await sendHtmlEmail({
    to: recipients,
    subject: `Team registered · ${input.teamName} · ${t.name} (${input.registrationCode})`,
    html,
    context: "football-confirmation",
  });
}

/** Internal alert to admin whenever a paid team registration is confirmed. */
export async function sendTeamAdminNotificationEmail(input: TeamConfirmationInput): Promise<void> {
  const t = input.tournament;
  const html = `
  <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f5f5f5;color:#1c1c1c">
    <div style="background:#111;color:#fff;border-radius:14px 14px 0 0;padding:18px 20px">
      <p style="margin:0;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#FFF201">Admin alert</p>
      <h1 style="margin:8px 0 0;font-size:20px">New paid team · ${escapeHtml(input.teamName)}</h1>
      <p style="margin:8px 0 0;font-size:13px;opacity:.85">${escapeHtml(t.name)} (${escapeHtml(t.slug)})</p>
    </div>
    <div style="background:#fff;border:1px solid #e5e5e5;border-top:0;border-radius:0 0 14px 14px;padding:20px">
      <table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.45">
        <tr><td style="padding:5px 0;color:#888;width:150px">Code</td><td style="padding:5px 0;font-family:ui-monospace,Menlo,monospace">${escapeHtml(input.registrationCode)}</td></tr>
        <tr><td style="padding:5px 0;color:#888">Team email</td><td style="padding:5px 0">${escapeHtml(input.teamEmail || "—")}</td></tr>
        <tr><td style="padding:5px 0;color:#888">Team logo</td><td style="padding:5px 0"><a href="${escapeAttr(input.teamLogoUrl)}">Open logo</a></td></tr>
        <tr><td style="padding:5px 0;color:#888">Manager</td><td style="padding:5px 0">${escapeHtml(input.managerName)} · ${escapeHtml(input.managerEmail)}</td></tr>
        <tr><td style="padding:5px 0;color:#888">Amount</td><td style="padding:5px 0">₹${formatInr(Number(input.amountInr) || 0)}</td></tr>
        <tr><td style="padding:5px 0;color:#888">Payment ID</td><td style="padding:5px 0;font-family:ui-monospace,Menlo,monospace;font-size:12px">${escapeHtml(input.razorpayPaymentId || "—")}</td></tr>
        <tr><td style="padding:5px 0;color:#888">Registration ID</td><td style="padding:5px 0;font-family:ui-monospace,Menlo,monospace;font-size:12px">${escapeHtml(input.registrationId)}</td></tr>
      </table>
      <p style="margin:16px 0 6px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#888">Squad</p>
      <table style="width:100%;border-collapse:collapse;font-size:13px;line-height:1.4">${squadTable(input.squad)}</table>
    </div>
  </div>`;

  await sendHtmlEmail({
    to: ADMIN_NOTIFY_EMAIL,
    subject: `New ${t.name} team · ${input.registrationCode} · ${input.teamName}`,
    html,
    context: "football-admin-notify",
  });
}
