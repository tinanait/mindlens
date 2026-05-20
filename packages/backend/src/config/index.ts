import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  llm: {
    apiKey: process.env.LLM_API_KEY || '',
    apiUrl: process.env.LLM_API_URL || 'https://api.openai.com/v1',
    provider: (process.env.LLM_PROVIDER || 'openai') as 'openai' | 'claude',
    anthropicApiKey: process.env.ANTHROPIC_API_KEY || '',
  },
  fcm: {
    serverKey: process.env.FCM_SERVER_KEY || '',
  },
  cors: {
    allowedOrigins: process.env.CORS_ORIGINS?.split(',') || ['*'],
  },
};

export function validateConfig(): void {
  const errors: string[] = [];
  if (!config.llm.apiKey && config.llm.provider === 'openai') {
    errors.push('LLM_API_KEY is required for OpenAI provider');
  }
  if (!config.llm.anthropicApiKey && config.llm.provider === 'claude') {
    errors.push('ANTHROPIC_API_KEY is required for Claude provider');
  }
  if (errors.length > 0) {
    console.warn('Config validation warnings:', errors.join('; '));
    // Don't throw — allow startup for development without keys
  }
}
