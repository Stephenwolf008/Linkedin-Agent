require("dotenv").config();

const config = {
  port: process.env.PORT ? Number(process.env.PORT) : 8787,

  // LLM Provider
  llm: {
    useOllama: process.env.USE_OLLAMA !== "false",
    openaiKey: process.env.OPENAI_API_KEY,
    ollamaHost: process.env.OLLAMA_HOST || "http://localhost:11434",
    ollamaModel: process.env.OLLAMA_MODEL || "llama3.2",
  },

  // Image Generation
  image: {
    usePollinations: process.env.USE_POLLINATIONS !== "false", // default true
    useDalle: process.env.USE_DALLE === "true",
  },

  // LinkedIn
  linkedin: {
    email: process.env.LINKEDIN_EMAIL,
    password: process.env.LINKEDIN_PASSWORD,
    feedUrl: process.env.LINKEDIN_FEED_URL || "https://www.linkedin.com/feed/",
    loginUrl:
      process.env.LINKEDIN_LOGIN_URL || "https://www.linkedin.com/login",
  },
};

module.exports = { config };
