import type { LLMAdapter, LLMCallRequest, LLMCallResponse } from './LLMAdapter';

export class OpenAIAdapter implements LLMAdapter {
  readonly providerName = 'openai';
  private readonly apiKey: string;
  private readonly model: string;
  private readonly baseUrl: string;

  constructor(apiKey: string, model = 'gpt-4o', baseUrl = 'https://api.openai.com/v1') {
    if (!apiKey) throw new Error('OpenAIAdapter requires an API key');
    this.apiKey = apiKey;
    this.model = model;
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  supportsImages(): boolean {
    return true;
  }

  async call(request: LLMCallRequest): Promise<LLMCallResponse> {
    const messages = this.buildMessages(request);
    const temperature = request.temperature ?? 0.7;
    const maxTokens = request.maxTokens ?? 1024;

    const body: Record<string, unknown> = {
      model: this.model,
      messages,
      temperature,
      max_tokens: maxTokens,
      response_format: { type: 'json_object' },
    };

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
      signal: request.signal,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      throw new Error(`OpenAI API error ${response.status}: ${errorText}`);
    }

    const data = (await response.json()) as {
      choices: Array<{ message: { content: string } }>;
      model: string;
      usage?: { prompt_tokens: number; completion_tokens: number };
    };

    const content = data.choices?.[0]?.message?.content ?? '';
    return {
      content,
      model: data.model,
      usage: data.usage
        ? { promptTokens: data.usage.prompt_tokens, completionTokens: data.usage.completion_tokens }
        : undefined,
    };
  }

  private buildMessages(request: LLMCallRequest): Array<Record<string, unknown>> {
    if (request.imageUrls && request.imageUrls.length > 0) {
      // Vision content array format
      const content: Array<Record<string, unknown>> = [
        { type: 'text', text: request.userMessage },
      ];
      for (const url of request.imageUrls) {
        content.push({
          type: 'image_url',
          image_url: { url, detail: 'low' },
        });
      }
      return [
        { role: 'system', content: request.systemPrompt },
        { role: 'user', content },
      ];
    }

    return [
      { role: 'system', content: request.systemPrompt },
      { role: 'user', content: request.userMessage },
    ];
  }
}
