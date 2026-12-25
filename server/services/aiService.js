import OpenAI from "openai";

let client = null;

export function isAIConfigured() {
  return Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim());
}

export function getOpenAI() {
  if (!isAIConfigured()) {
    const error = new Error(
      "AI is not configured on this server. Set OPENAI_API_KEY in server/.env."
    );
    error.statusCode = 503;
    throw error;
  }
  if (!client) {
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
}

const openai = {
  chat: {
    completions: {
      create: (params) => getOpenAI().chat.completions.create(params),
    },
  },
};

export default openai;
