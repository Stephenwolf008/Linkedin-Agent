const { chat } = require("./llm");
const { generateImagesForPost } = require("./images");

function buildPromptBuilderAgentPrompt(rawInput, options) {
  const tone = options?.tone || "professional, authentic";
  const audience = options?.audience || "general LinkedIn audience";
  const length = options?.length || "medium";
  const hashtags = options?.hashtags || "";

  return [
    {
      role: "system",
      content: `You are a Prompt Builder Agent. Your job is to convert a user's raw input about a LinkedIn post into a detailed, structured prompt for a Writer Agent.

Follow these rules:
1. Analyze the raw input and identify the core topic, key points, and emotional angle
2. Create a comprehensive prompt that includes:
   - Target audience characteristics
   - Tone and style guidelines
   - Required structure (hook, context, takeaways, CTA)
   - Specific content requirements
   - Hashtag strategy
   - Word count guidance
3. Output ONLY the writer prompt - no explanations, no markdown formatting`,
    },
    {
      role: "user",
      content: `Raw input: "${rawInput}"

User preferences:
- Tone: ${tone}
- Audience: ${audience}
- Length: ${length}
- Preferred hashtags: ${hashtags}

Generate the writer prompt:`,
    },
  ];
}

function buildWriterAgentPrompt(writerPrompt, rawInput) {
  return [
    {
      role: "system",
      content: `You are a professional LinkedIn content writer. Write engaging, authentic posts that provide value to readers.

Guidelines:
- Start with a strong hook (1-2 lines max)
- Include personal context or story
- Provide 3-5 actionable takeaways
- End with a thoughtful question as CTA
- Use line breaks for readability
- Avoid excessive emojis
- No clickbait or exaggerated claims
- Include relevant hashtags at the end
- Keep it authentic and professional

Structure your response as the actual LinkedIn post text, nothing else.`,
    },
    {
      role: "user",
      content: `Write a LinkedIn post based on this prompt:

${writerPrompt}

Original idea: ${rawInput}

Write the post now:`,
    },
  ];
}

async function generateDraft(rawInput, options) {
  // Step 1: Prompt Builder Agent creates detailed writer prompt
  const promptBuilderMessages = buildPromptBuilderAgentPrompt(
    rawInput,
    options,
  );
  const writerPrompt = await chat(promptBuilderMessages, {
    model: "gpt-4o-mini",
    temperature: 0.7,
    maxTokens: 800,
  });

  // Step 2: Writer Agent creates the actual post
  const writerMessages = buildWriterAgentPrompt(writerPrompt, rawInput);
  const postText = await chat(writerMessages, {
    model: "gpt-4o-mini",
    temperature: 0.8,
    maxTokens: 1500,
  });

  // Step 3: Image Agent generates images based on post content
  const images = await generateImagesForPost(postText, 2);

  return { writerPrompt, postText, images };
}

module.exports = { generateDraft };
