import { SQUAD_SLOTS, type SquadSlot } from "./footballTournamentConfig";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type SquadInput = Record<string, { name: string; email: string }>;

export type NormalizedSquadMember = {
  slot: string;
  role: SquadSlot["role"];
  label: string;
  name: string;
  email: string;
};

export function normalizeEmail(raw: unknown): string {
  return String(raw ?? "").trim().toLowerCase();
}

export function normalizeName(raw: unknown): string {
  return String(raw ?? "").replace(/\s+/g, " ").trim();
}

export function teamNameKey(teamName: string): string {
  return normalizeName(teamName).toLowerCase();
}

/** Returns an error message, or null if valid. Same rules on client + server. */
export function validateSquad(
  squad: SquadInput,
  slots: SquadSlot[] = SQUAD_SLOTS
): { error: string | null; members: NormalizedSquadMember[] } {
  const members: NormalizedSquadMember[] = [];
  const seen = new Map<string, string>();
  for (const slot of slots) {
    const row = squad?.[slot.key];
    const name = normalizeName(row?.name);
    const email = normalizeEmail(row?.email);
    if (!name) return { error: `Enter the full name for ${slot.label}.`, members };
    if (name.length > 80) return { error: `${slot.label}'s name is too long.`, members };
    if (!EMAIL_RE.test(email)) return { error: `Enter a valid email for ${slot.label}.`, members };
    const clash = seen.get(email);
    if (clash)
      return {
        error: `${slot.label} and ${clash} have the same email. Each player needs their own email.`,
        members,
      };
    seen.set(email, slot.label);
    members.push({ slot: slot.key, role: slot.role, label: slot.label, name, email });
  }
  return { error: null, members };
}
