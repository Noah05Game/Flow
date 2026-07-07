import 'dotenv/config';

/**
 * Flow configuration.
 *
 * Everything a non-developer would want to tweak lives in this file or in
 * `.env`. Nothing in here that is secret (the API key) ever gets sent to
 * the browser — only `getPublicConfig()` below is exposed over HTTP.
 */

const config = {
  appName: 'Flow',
  poweredBy: '05 AI',

  // Provider connection details. Keep the key in `.env`, never hard-code it.
  provider: {
    name: 'Pollinations',
    baseUrl: 'https://text.pollinations.ai/openai',
    apiKey: process.env.POLLINATIONS_API_KEY || '',
  },

  // Add or remove models here. `label` is what shows up in the dropdown,
  // `id` is what gets sent to the provider.
  models: {
    available: [
      { id: 'openai', label: 'Flow (Balanced)' },
      { id: 'openai-large', label: 'Flow Pro (Advanced)' },
      { id: 'mistral', label: 'Flow Fast' },
      { id: 'llama', label: 'Flow Llama' },
    ],
    default: 'openai',
  },

  systemPrompt:
    process.env.FLOW_SYSTEM_PROMPT ||
    'You are Flow, a personal AI assistant powered by 05 AI. You are helpful, ' +
      'intelligent, concise, and capable of helping users with coding, research, ' +
      'writing, planning, and general tasks. Always refer to yourself as Flow. ' +
      'Never mention that you are built on any other underlying model or company.',

  rateLimit: {
    windowMs: 60 * 1000, // 1 minute
    max: 30, // 30 requests per minute per IP
  },

  server: {
    port: process.env.PORT || 8787,
    corsOrigin: process.env.CORS_ORIGIN || '*',
  },
};

// Only the fields the frontend is allowed to see. The API key never leaves
// this file.
export function getPublicConfig() {
  return {
    appName: config.appName,
    poweredBy: config.poweredBy,
    models: config.models,
  };
}

export default config;
