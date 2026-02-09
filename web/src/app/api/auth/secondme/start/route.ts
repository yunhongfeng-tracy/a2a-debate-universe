export const runtime = "nodejs";

import crypto from "crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const STATE_COOKIE = "secondme_oauth_state";

export async function GET() {
  const authorizeUrl = process.env.SECONDME_AUTHORIZE_URL;
  const clientId = process.env.SECONDME_CLIENT_ID;
  const redirectUri = process.env.SECONDME_REDIRECT_URI;

  if (!authorizeUrl || !clientId || !redirectUri) {
    return NextResponse.json(
      {
        ok: false,
        error: "Missing SECONDME_AUTHORIZE_URL/CLIENT_ID/REDIRECT_URI in env",
      },
      { status: 500 }
    );
  }

  const state = crypto.randomBytes(16).toString("hex");
  const jar = await cookies();
  jar.set({ name: STATE_COOKIE, value: state, httpOnly: true, sameSite: "lax", path: "/", maxAge: 10 * 60 });

  const url = new URL(authorizeUrl);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  // TODO: scope may differ; will confirm from docs
  url.searchParams.set("scope", "user.info");
  url.searchParams.set("state", state);

  return NextResponse.redirect(url);
}
