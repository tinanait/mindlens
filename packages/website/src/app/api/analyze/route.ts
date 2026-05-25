import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import type { DecisionResult as Decision, PersonaResponse } from '@teen-content-guardian/shared';
import { streamPersonaAnalysis } from '@/lib/server/personaStream';
import { getDecisionEngine } from '@/lib/server/decisionEngine';

export const runtime = 'nodejs';
export const maxDuration = 60;
export const dynamic = 'force-dynamic';

const analyzeSchema = z.object({
  text: z.string().min(1).max(2000),
  imageUrls: z.array(z.string()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = analyzeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid request body' },
        { status: 400 },
      );
    }

    const collectedResponses: PersonaResponse[] = [];
    await streamPersonaAnalysis(
      parsed.data.text,
      (response) => {
        collectedResponses.push(response);
      },
      request.signal,
      parsed.data.imageUrls,
    );

    const decision = getDecisionEngine().decide(collectedResponses) as Decision;

    return NextResponse.json({
      personaResponses: collectedResponses,
      decision,
      analyzedAt: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
