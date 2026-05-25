import { getDecisionEngine } from '@/lib/server/decisionEngine';
import { streamPersonaAnalysis } from '@/lib/server/personaStream';
import type { PersonaResponse } from '@teen-content-guardian/shared';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 60;
export const dynamic = 'force-dynamic';

function parseImageUrls(raw: string | null): string[] | undefined {
  if (!raw) return undefined;
  const urls = raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  return urls.length > 0 ? urls : undefined;
}

function createSseResponse(stream: ReadableStream<Uint8Array>): Response {
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}

export async function GET(request: NextRequest) {
  const text = request.nextUrl.searchParams.get('text');
  if (!text) {
    return NextResponse.json({ error: 'text is required' }, { status: 400 });
  }

  const imageUrls = parseImageUrls(request.nextUrl.searchParams.get('imageUrls'));
  const abortController = new AbortController();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const encoder = new TextEncoder();
      let closed = false;

      const close = () => {
        if (closed) return;
        closed = true;
        controller.close();
      };

      const send = (event: string, data: unknown) => {
        if (closed || abortController.signal.aborted) return;
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
        );
      };

      const handleAbort = () => {
        abortController.abort();
        close();
      };

      request.signal.addEventListener('abort', handleAbort);

      try {
        const responses: PersonaResponse[] = await streamPersonaAnalysis(
          text,
          (response) => send('persona', response),
          abortController.signal,
          imageUrls,
        );

        if (abortController.signal.aborted) {
          return;
        }

        const decision = getDecisionEngine().decide(responses);
        send('decision', decision);
        send('done', {});
      } catch (error) {
        if (!abortController.signal.aborted) {
          send('error', {
            error: error instanceof Error ? error.message : String(error),
          });
        }
      } finally {
        request.signal.removeEventListener('abort', handleAbort);
        close();
      }
    },
    cancel() {
      abortController.abort();
    },
  });

  return createSseResponse(stream);
}
