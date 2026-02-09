export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { deleteSession } from "@/lib/auth/session";

export async function POST() {
  await deleteSession();
  return NextResponse.redirect(new URL("/", new URL(process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000")));
}
