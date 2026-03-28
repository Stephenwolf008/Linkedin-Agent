require("dotenv").config();

const config = {
  port: process.env.PORT ? Number(process.env.PORT) : 8787,

  // LLM Provider
  llm: {
    geminiKey: process.env.GEMINI_API_KEY,
  },

  // Security
  apiKey: process.env.API_KEY,
};

module.exports = { config };
