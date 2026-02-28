const { config } = require('./config')
const path = require('path')
const fs = require('fs')
const { nanoid } = require('nanoid')

// Pollinations.ai - completely free image generation, no API key needed
async function generatePollinationsImage(prompt, options = {}) {
  const width = options.width || 1024
  const height = options.height || 1024
  const seed = options.seed || Math.floor(Math.random() * 1000000)
  
  // Pollinations supports URL-based generation
  const encodedPrompt = encodeURIComponent(prompt)
  const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&seed=${seed}&nologo=true`
  
  // Download the image
  const res = await fetch(imageUrl)
  if (!res.ok) {
    throw new Error(`Pollinations error: ${res.status}`)
  }
  
  const buffer = Buffer.from(await res.arrayBuffer())
  const filename = `${nanoid()}.png`
  const filepath = path.join(__dirname, '..', 'uploads', filename)
  
  fs.mkdirSync(path.dirname(filepath), { recursive: true })
  fs.writeFileSync(filepath, buffer)
  
  return {
    id: nanoid(),
    url: `/uploads/${filename}`,
    alt: prompt.slice(0, 100),
    localPath: filepath,
  }
}

// OpenAI DALL-E (requires API key, but gpt-4o-mini users get some image credits)
async function generateDalleImage(prompt, options = {}) {
  if (!config.llm.openaiKey) {
    throw new Error('OPENAI_API_KEY not configured for DALL-E')
  }
  
  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${config.llm.openaiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'dall-e-3',
      prompt,
      n: 1,
      size: '1024x1024',
    }),
  })
  
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`DALL-E error: ${res.status} - ${err}`)
  }
  
  const data = await res.json()
  const imageUrl = data.data[0]?.url
  
  // Download and save locally
  const imageRes = await fetch(imageUrl)
  const buffer = Buffer.from(await imageRes.arrayBuffer())
  const filename = `${nanoid()}.png`
  const filepath = path.join(__dirname, '..', 'uploads', filename)
  
  fs.mkdirSync(path.dirname(filepath), { recursive: true })
  fs.writeFileSync(filepath, buffer)
  
  return {
    id: nanoid(),
    url: `/uploads/${filename}`,
    alt: prompt.slice(0, 100),
    localPath: filepath,
  }
}

// Main image generation function
async function generateImage(prompt, options = {}) {
  if (config.image.useDalle) {
    return generateDalleImage(prompt, options)
  }
  return generatePollinationsImage(prompt, options)
}

// Generate multiple images for a post
async function generateImagesForPost(postText, count = 2) {
  // Extract key themes from post for image prompts
  const themes = extractThemes(postText)
  
  const images = []
  for (let i = 0; i < count; i++) {
    const imagePrompt = `Professional LinkedIn post image about: ${themes}. Style: clean, modern, minimal, professional photography or illustration. ${i === 0 ? 'Main visual.' : 'Supporting visual.'}`
    
    try {
      const img = await generateImage(imagePrompt)
      images.push(img)
    } catch (err) {
      console.error('Image generation failed:', err)
      // Continue with fewer images if one fails
    }
  }
  
  return images
}

function extractThemes(text) {
  // Simple theme extraction - take first sentence or first 100 chars
  const firstSentence = text.split(/[.!?]/)[0] || text
  return firstSentence.slice(0, 150)
}

module.exports = { generateImage, generateImagesForPost }
