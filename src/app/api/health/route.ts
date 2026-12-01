import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/** Unauthenticated liveness + DB check for load balancers and uptime monitors. */
export async function GET() {
  const headers = { 'Cache-Control': 'no-store' };
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: 'ok', database: 'ok' }, { headers });
  } catch (err) {
    console.error('[health] database check failed', err);
    return NextResponse.json({ status: 'error', database: 'error' }, { status: 503, headers });
  }
}
