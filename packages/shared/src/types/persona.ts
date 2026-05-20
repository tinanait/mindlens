// Gender as string for inclusive representation
export interface PersonaConfig {
  id: string;
  name: string;
  age: number;
  gender: string;
  description: string;
  sensitiveDomains: string[]; // e.g. ['body-image', 'social-exclusion']
  systemPrompt: string;
  outputFormat: string; // JSON schema description
}

export enum EmotionalState {
  NEUTRAL = 'neutral',
  ANXIOUS = 'anxious',
  SAD = 'sad',
  ANGRY = 'angry',
  HOPELESS = 'hopeless',
  WORTHLESS = 'worthless',
  FEARFUL = 'fearful',
  GUILTY = 'guilty',
}

export enum CognitiveDistortion {
  ALL_OR_NOTHING = 'all-or-nothing',
  OVERGENERALIZATION = 'overgeneralization',
  MENTAL_FILTER = 'mental-filter',
  CATASTROPHIZING = 'catastrophizing',
  PERSONALIZATION = 'personalization',
  EMOTIONAL_REASONING = 'emotional-reasoning',
  LABELING = 'labeling',
  MAGNIFICATION = 'magnification',
  SHOULD_STATEMENTS = 'should-statements',
}

export interface PersonaResponse {
  personaId: string;
  personaName: string;
  innerMonologue: string;
  emotionalState: EmotionalState;
  cognitiveDistortions: CognitiveDistortion[];
  dangerScore: number; // 0-10
  reasoning: string;
  timestamp: number;
  error?: string; // if LLM call failed
}
