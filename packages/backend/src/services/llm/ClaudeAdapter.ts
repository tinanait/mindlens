import type { LLMAdapter, LLMCallRequest, LLMCallResponse } from './LLMAdapter';

export class ClaudeAdapter implements LLMAdapter {
  readonly providerName = 'claude';
  private readonly apiKey: string;
  private readonly model: string;
  private readonly baseUrl: string;

  constructor(
    apiKey: string,
    model = 'claude-3-5-sonnet-20241022',
    baseUrl = 'https://api.anthropic.com/v1',
  ) {
    if (!apiKey) throw new Error('ClaudeAdapter requires an API key');
    this.apiKey = apiKey;
    this.model = model;
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  supportsImages(): boolean {
    return true;
  }

  async call(request: LLMCallRequest): Promise<LLMCallResponse> {
    const systemPrompt = request.systemPrompt;
    const messages = await this.buildMessages(request);
    const maxTokens = request.maxTokens ?? 1024;

    const body: Record<string, unknown> = {
      model: this.model,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages,
    };

    if (request.temperature !== undefined) {
      body.temperature = request.temperature;
    }

    const response = await fetch(`${this.baseUrl}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(body),
      signal: request.signal,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      throw new Error(`Claude API error ${response.status}: ${errorText}`);
    }

    const data = (await response.json()) as {
      content: Array<{ type: string; text?: string }>;
      model: string;
      usage?: { input_tokens: number; output_tokens: number };
    };

    const textContent = data.content?.find((c) => c.type === 'text')?.text ?? '';
    return {
      content: textContent,
      model: data.model,
      usage: data.usage
        ? { promptTokens: data.usage.input_tokens, completionTokens: data.usage.output_tokens }
        : undefined,
    };
  }

  private async buildMessages(
    request: LLMCallRequest,
  ): Promise<Array<Record<string, unknown>>> {
    const userMessage = request.userMessage;

    if (request.imageUrls && request.imageUrls.length > 0) {
      const content: Array<Record<string, unknown>> = [
        { type: 'text', text: userMessage },
      ];

      for (const url of request.imageUrls) {
        const imageBlock = await this.fetchImageAsBase64(url, request.signal);
        content.push(imageBlock);
      }

      return [{ role: 'user', content }];
    }

    return [{ role: 'user', content: userMessage }];
  }

  private async fetchImageAsBase64(url: string, signal?: AbortSignal): Promise<Record<string, unknown>> {
    const response = await fetch(url, { signal });
    if (!response.ok) {
      throw new Error(`Failed to fetch image at ${url}: ${response.status}`);
    }

    const contentType = response.headers.get('content-type') ?? 'image/jpeg';
    const buffer = await response.arrayBuffer();
    const base64 = Buffer.from(buffer).toString('base64');

    return {
      type: 'image',
      source: {
        type: 'base64',
        media_type: contentType,
        data: base64,
      },
    };
  }
}
