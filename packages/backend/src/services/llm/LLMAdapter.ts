export interface LLMCallRequest {
  systemPrompt: string;
  userMessage: string;
  imageUrls?: string[];
  temperature?: number;
  maxTokens?: number;
  signal?: AbortSignal;
}

export interface LLMCallResponse {
  content: string;
  model: string;
  usage?: { promptTokens: number; completionTokens: number };
}

export interface LLMAdapter {
  readonly providerName: string;
  call(request: LLMCallRequest): Promise<LLMCallResponse>;
  supportsImages(): boolean;
}
