export type AIProvider = 'openai' | 'anthropic' | 'google';
export type AIModel = string;

export type TransformTool = 'rephrase' | 'rewrite' | 'refine' | 'expand' | 'summarize';

export interface AISettings {
  provider: AIProvider;
  model: AIModel;
  apiKey: string;
  isConfigured: boolean;
  isConnected: boolean;
}

export interface VaultItem {
  id: string;
  originalText: string;
  transformedText: string;
  tool: TransformTool;
  category: string;
  timestamp: number;
}

export interface TransformResult {
  text: string;
  index: number;
}
