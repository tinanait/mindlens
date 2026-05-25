import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    version: '0.1.0',
    llmConfigured: !!process.env.LLM_API_KEY,
    timestamp: new Date().toISOString(),
  });
}
