import { NextRequest, NextResponse } from "next/server";
import { TEAM_LOGO_MIME_TYPES } from "@/lib/footballTournamentConfig";

/** Proxies to the Ofside API for a presigned S3 upload URL for the team logo. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const fileName = String(body?.fileName || "").slice(0, 120);
    const fileType = String(body?.fileType || "");
    if (!fileName || !(TEAM_LOGO_MIME_TYPES as readonly string[]).includes(fileType)) {
      return NextResponse.json(
        { success: false, message: "Upload a JPG, PNG or WebP image." },
        { status: 400 }
      );
    }

    const apiUrl = (process.env.API_URL || "").trim();
    if (!apiUrl) {
      return NextResponse.json(
        { success: false, message: "Logo uploads are not configured yet." },
        { status: 500 }
      );
    }

    const response = await fetch(`${apiUrl.replace(/\/$/, "")}/api/events/team-logo-url`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileName, fileType }),
      cache: "no-store",
    });
    const data = await response.json().catch(() => ({}));
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log("[football-team/logo-url] error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to prepare logo upload." },
      { status: 500 }
    );
  }
}
