export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { createSessionForUser } from "@/lib/auth/session";

const STATE_COOKIE = "secondme_oauth_state";

async function exchangeCodeForToken(code: string) {
  const tokenUrl = process.env.SECONDME_TOKEN_URL;
  const clientId = process.env.SECONDME_CLIENT_ID;
  const clientSecret = process.env.SECONDME_CLIENT_SECRET;
  const redirectUri = process.env.SECONDME_REDIRECT_URI;

  if (!tokenUrl || !clientId || !clientSecret || !redirectUri) {
    throw new Error("Missing SECONDME_TOKEN_URL/CLIENT_ID/CLIENT_SECRET/REDIRECT_URI");
  }

  const body = new URLSearchParams();
  body.set("grant_type", "authorization_code");
  body.set("code", code);
  body.set("redirect_uri", redirectUri);
  body.set("client_id", clientId);
  body.set("client_secret", clientSecret);

  const res = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Token exchange failed: ${res.status} ${text}`);
  }

  return res.json() as Promise<{ code: number; data: { accessToken: string; refreshToken?: string; tokenType?: string; expiresIn?: number; scope?: string[] } }>;
}

async function fetchSecondMeUserInfo(accessToken: string) {
  const base = process.env.SECONDME_API_BASE || "https://app.mindos.com/gate/lab";
  const url = `${base}/api/secondme/user/info`;

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`User info failed: ${res.status} ${text}`);
  }
  return res.json() as Promise<{ code: number; data: { userId: string; name?: string } }>;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get("code");
    const state = searchParams.get("state");

    if (!code) return NextResponse.json({ ok: false, error: "Missing code" }, { status: 400 });

    const jar = await cookies();
    const expectedState = jar.get(STATE_COOKIE)?.value;
    jar.set({ name: STATE_COOKIE, value: "", path: "/", expires: new Date(0) });

    if (!state || !expectedState || state !== expectedState) {
      return NextResponse.json({ ok: false, error: "Invalid state" }, { status: 400 });
    }

    // If endpoints not configured yet, fail clearly
    if (!process.env.SECONDME_TOKEN_URL || !process.env.SECONDME_AUTHORIZE_URL) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "SecondMe OAuth endpoints not configured. Please set SECONDME_AUTHORIZE_URL and SECONDME_TOKEN_URL.",
        },
        { status: 500 }
      );
    }

    const tokenResp = await exchangeCodeForToken(code);

    if ((tokenResp as any).code !== 0) {
      return NextResponse.json({ ok: false, error: "Token exchange non-zero code", tokenResp }, { status: 502 });
    }

    const accessToken = tokenResp.data.accessToken;
    const info = await fetchSecondMeUserInfo(accessToken);

    if (info.code !== 0) {
      return NextResponse.json({ ok: false, error: "SecondMe returned non-zero code", info }, { status: 502 });
    }

    const secondmeUserId = info.data.userId;
    const displayName = info.data.name || `SecondMe-${secondmeUserId}`;

    const user = await prisma.user.upsert({
      where: { secondmeUserId },
      update: { displayName },
      create: { secondmeUserId, displayName },
    });

    await createSessionForUser(user.id);

    return NextResponse.redirect(new URL("/topics", new URL(process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000")));
  } catch (e: any) {
    return NextResponse.json(
      {
        ok: false,
        error: "Callback failed",
        message: e?.message || String(e),
      },
      { status: 500 }
    );
  }
}
