const { GoogleGenerativeAI } = require('@google/generative-ai');
const { config } = require('./config');

async function chat(prompt, options = {}) {
  const provider = options.provider || 'gemini';

  if (provider === 'ollama') {
    return chatOllama(prompt, options);
  }
  return chatGemini(prompt, options);
}

async function chatOllama(prompt, options = {}) {
  try {
    const res = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "phi3:mini",
        prompt: prompt,
        stream: false,
        system: options.systemInstruction || "",
        options: {
          temperature: options.temperature || 0.7
        }
      })
    });
    
    if (!res.ok) {
      throw new Error(`Ollama Error: ${res.statusText}`);
    }
    
    const data = await res.json();
    return data.response;
  } catch (err) {
    console.error("Local Ollama Error:", err);
    throw new Error("Make sure Ollama is running locally with the 'phi3:mini' model installed.");
  }
}

async function chatGemini(prompt, options = {}) {
  if (!config.llm.geminiKey) {
    throw new Error('GEMINI_API_KEY not configured in .env');
  }

  const modelName = options.model || 'gemini-flash-latest';
  const genAI = new GoogleGenerativeAI(config.llm.geminiKey);
  const model = genAI.getGenerativeModel({ 
    model: modelName,
    systemInstruction: options.systemInstruction || '',
  });
  
  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: options.temperature || 0.7,
    }
  });

  const response = await result.response;
  return response.text();
}

module.exports = { chat };
