import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ ok: true, service: 'a2a-debate-council', ts: new Date().toISOString() });
}
