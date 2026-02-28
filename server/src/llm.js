const { config } = require('./config')

// OpenAI provider (free tier available for new accounts)
async function openAIChat(messages, options = {}) {
  if (!config.llm.openaiKey) {
    throw new Error('OPENAI_API_KEY not configured in .env')
  }
  
  const model = options.model || 'gpt-4o-mini' // Cheapest option, good quality
  
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${config.llm.openaiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens ?? 1500,
    }),
  })
  
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`OpenAI API error: ${res.status} - ${err}`)
  }
  
  const data = await res.json()
  return data.choices[0]?.message?.content?.trim() || ''
}

// Ollama provider (completely free, local)
async function ollamaChat(messages, options = {}) {
  const model = options.model || config.llm.ollamaModel
  
  // Convert messages to Ollama format
  const prompt = messages.map(m => {
    if (m.role === 'system') return `[System]: ${m.content}`
    if (m.role === 'user') return `[User]: ${m.content}`
    if (m.role === 'assistant') return `[Assistant]: ${m.content}`
    return m.content
  }).join('\n\n')
  
  const res = await fetch(`${config.llm.ollamaHost}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      prompt,
      stream: false,
      options: {
        temperature: options.temperature ?? 0.7,
      },
    }),
  })
  
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Ollama API error: ${res.status} - ${err}`)
  }
  
  const data = await res.json()
  return data.response?.trim() || ''
}

// Main chat function - chooses provider based on config
async function chat(messages, options = {}) {
  if (config.llm.useOllama) {
    return ollamaChat(messages, options)
  }
  return openAIChat(messages, options)
}

module.exports = { chat, openAIChat, ollamaChat }
