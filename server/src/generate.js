const { chat } = require("./llm");

function buildSinglePostSystemPrompt() {
  return `You are a top-tier LinkedIn ghostwriter for founders and tech leaders. Your posts go viral because they are insanely easy to read, highly insightful, and perfectly formatted.

Strict Formatting Rules:
1. The hook MUST be a 1-line scroll-stopper. Make it provocative, contrarian, or highly curiosity-inducing.
2. Use DOUBLE LINE BREAKS between every single sentence or very short paragraph. No walls of text!
3. Use bullet points or numbered lists (with simple emojis like 💡 or 👉) for scanability.
4. Keep all sentences extremely short, punchy, and conversational. Eliminate all fluff.
5. Provide actionable, real-world takeaways.
6. End with a 1-line question to drive comments.
7. Include exactly 3-5 relevant hashtags at the very bottom.
Output ONLY the LinkedIn post text, nothing else.`;
}

function buildSeriesPlanSystemPrompt() {
  return `You are an expert Content Strategist. Your task is to plan a multi-day series of LinkedIn posts around a specific topic.

Guidelines:
- Create a cohesive, progressive learning journey over the specified number of days
- Day 1 should be an Introduction/Hook/Why this matters
- Middle days should be progressive learning or insights
- The Final day should be a Summary/Results/Call to Action
- For each day, provide ONLY the topic/focus and a brief description of what the post will cover.

Return the response as a valid JSON array of objects. Example format:
[
  { "day": 1, "topic": "Introduction to the topic", "description": "Why this matters..." },
  { "day": 2, "topic": "Core concepts", "description": "Understanding..." }
]
Output ONLY valid JSON, without markdown blocks.`;
}

function buildSeriesPostSystemPrompt() {
  return `You are a top-tier LinkedIn ghostwriter writing a highly engaging multi-day series.

Strict Formatting Rules:
1. The post MUST start with exactly: "Day {Current Day}/{Total Days} of {Series Title}" followed by a DOUBLE LINE BREAK.
2. The very next line MUST be a 1-line scroll-stopping hook.
3. Use DOUBLE LINE BREAKS between every single sentence or very short paragraph. No walls of text!
4. Use bullet points or numbered lists for scanability.
5. Keep all sentences extremely short, punchy, and conversational.
6. Include a "Continuity Line" near the end (e.g., "Yesterday we covered X... Tomorrow I'll reveal Y...").
7. End with a 1-line question to drive comments.
8. Include exactly 3-5 hashtags at the bottom.
Output ONLY the LinkedIn post text, nothing else.`;
}

async function generateSingleDraft(rawInput, options) {
  const tone = options?.tone || "professional";
  const audience = options?.audience || "general audience";
  const length = options?.length || "medium";

  const userPrompt = `
Topic/Idea: ${rawInput || 'Suggest a trending topic in tech/startups'}
Parameters: 
- Tone: ${tone}
- Target Audience: ${audience}
- Length: ${length}

Write the post now:
  `;

  const postText = await chat(userPrompt, {
    systemInstruction: buildSinglePostSystemPrompt(),
    temperature: 0.8,
    provider: options?.provider
  });

  return { postText };
}

async function generateSeriesPlan(seriesTitle, totalDays, options) {
  const userPrompt = `Plan a ${totalDays}-day LinkedIn content series titled "${seriesTitle}".`;
  
  const planJsonString = await chat(userPrompt, {
    systemInstruction: buildSeriesPlanSystemPrompt(),
    temperature: 0.7,
    provider: options?.provider
  });

  try {
    return JSON.parse(planJsonString.trim());
  } catch(e) {
    // Basic fallback parsing if the LLM output markdown
    const cleaned = planJsonString.replace(/^```json/m, '').replace(/```$/m, '').trim();
    return JSON.parse(cleaned);
  }
}

async function generateSeriesDraft(seriesTitle, totalDays, currentDay, dayTopic, dayDescription, tone, audience, length, options) {
  const userPrompt = `
Series Info:
- Title: ${seriesTitle}
- Total Days: ${totalDays}
- Current Day: ${currentDay}

Today's Focus:
- Topic: ${dayTopic}
- Description: ${dayDescription}

Parameters:
- Tone: ${tone || 'professional'}
- Target Audience: ${audience || 'general audience'}
- Length: ${length || 'medium'}

Write the post now. Start exactly with "Day ${currentDay}/${totalDays} of ${seriesTitle}":
  `;

  const postText = await chat(userPrompt, {
    systemInstruction: buildSeriesPostSystemPrompt(),
    temperature: 0.8,
    provider: options?.provider
  });

  return { postText };
}

// Keeping images import generic for future or returning mock prompt
async function generateImagePrompt(postText, options) {
  const prompt = `Based on the following LinkedIn post, suggest a brief, highly visual prompt for an AI image generator to create an accompanying image. The image should be professional, compelling, and relevant. Output ONLY the image prompt text. \n\nPost: ${postText}`;
  
  const imagePrompt = await chat(prompt, {
    temperature: 0.7,
    provider: options?.provider
  });
  
  return imagePrompt;
}

async function getTrendingTopics(options) {
  const prompt = `As an expert in modern tech, startups, AI, and career growth, list exactly 4 current, highly-engaging trending topics suitable for short impactful LinkedIn posts today.

Return the response as a simple JSON array of 4 strings. Output ONLY valid JSON, with NO code blocks or markdown formatting. 
Example format:
["Current trend 1", "Current trend 2", "Current trend 3", "Current trend 4"]`;

  try {
    const responseText = await chat(prompt, {
      temperature: 0.9,
      provider: options?.provider
    });
    
    // Clean potential markdown blocks just in case
    const cleaned = responseText.replace(/^```json/m, '').replace(/```$/m, '').trim();
    const topics = JSON.parse(cleaned);
    
    if (Array.isArray(topics) && topics.length >= 1) {
      return topics.slice(0, 4);
    }
    throw new Error("Invalid format");
  } catch (err) {
    console.error("Trends generation failed:", err);
    // Fallback if AI parsing fails
    return [
      "AI Agents replacing traditional SaaS workflows",
      "The death of the 'Hustle Culture' in Tech",
      "Why solo founders are shipping faster than teams",
      "The rise of specialized Developer Portals"
    ];
  }
}

module.exports = { generateSingleDraft, generateSeriesPlan, generateSeriesDraft, generateImagePrompt, getTrendingTopics };
