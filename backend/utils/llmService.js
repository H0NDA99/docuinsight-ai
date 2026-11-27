const { OpenAI } = require('openai');

/**
 * Truncates text if it exceeds maximum safe token/character threshold for prompt
 */
function truncateTextForPrompt(text, maxChars = 65000) {
  if (text.length <= maxChars) return text;
  return text.slice(0, maxChars) + '\n\n[...Text truncated due to length limits...]';
}

/**
 * Fallback analytical summarizer when no LLM API key is provided.
 * Generates structured topics based on headings and paragraph structures.
 */
function generateFallbackSummary(rawText, fileDetails) {
  const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);
  const potentialHeadings = lines.filter(l => 
    (l.length < 80 && (l.startsWith('#') || l.endsWith(':') || /^[0-9]+[\.\)]\s/.test(l) || /^[A-Z\s]{4,}$/.test(l)))
  );

  const topics = [];
  const sampleHeadings = potentialHeadings.slice(0, 5);

  if (sampleHeadings.length > 0) {
    sampleHeadings.forEach((heading, idx) => {
      const cleanTitle = heading.replace(/^[#0-9\.\:\-\s]+/, '').trim() || `Topic ${idx + 1}`;
      topics.push({
        title: cleanTitle,
        summary: `Analysis of section "${cleanTitle}": Outlines operational aspects, guidelines, and domain context referenced in the document.`,
        keyTakeaways: [
          `Key requirement or specification identified in section ${idx + 1}.`,
          `Associated workflow or parameter outlined in documentation.`,
          `Recommendations and contextual guidance summarized from content.`
        ],
        tags: ['Extracted Section', 'Key Topic']
      });
    });
  } else {
    // Generic fallback split into conceptual topics
    topics.push(
      {
        title: 'Executive Overview & Primary Objective',
        summary: 'The uploaded document introduces the core thesis, objective, and context of the material provided.',
        keyTakeaways: [
          'Outlines primary purpose and domain scope.',
          'Establishes key milestones and definitions.',
          'Introduces foundational criteria referenced throughout.'
        ],
        tags: ['Overview', 'Objectives']
      },
      {
        title: 'Core Methodologies & Technical Details',
        summary: 'Details processes, data specifications, functional structure, and procedural workflows.',
        keyTakeaways: [
          'Technical requirements and architectural guidelines.',
          'Execution procedures and workflow coordination.',
          'Key parameters and configuration standards.'
        ],
        tags: ['Architecture', 'Implementation']
      },
      {
        title: 'Conclusions & Next Action Items',
        summary: 'Summarizes key findings, anticipated outcomes, and critical next steps for review.',
        keyTakeaways: [
          'Validation and verification checkpoints.',
          'Strategic outcomes and operational benefits.',
          'Recommendations for subsequent implementation stages.'
        ],
        tags: ['Outcomes', 'Recommendations']
      }
    );
  }

  const wordCount = rawText.split(/\s+/).filter(Boolean).length;

  return {
    isMockFallback: true,
    overallSummary: `The document encompasses ${fileDetails.length} file source(s) with approximately ${wordCount} total words. It covers key operational specifications, architectural components, and systematic recommendations. (Note: Running in built-in mock analyzer mode because no OpenAI/Gemini API key was configured in backend/.env).`,
    readingTimeMinutes: Math.max(1, Math.ceil(wordCount / 220)),
    topics,
    actionItems: [
      'Review core sections and parameters highlighted in the summary.',
      'Configure OPENAI_API_KEY or GEMINI_API_KEY in backend/.env to switch to live LLM generation.',
      'Export analysis report to PDF using the export button.'
    ]
  };
}

/**
 * Analyzes text with OpenAI API
 */
async function analyzeWithOpenAI(apiKey, text, fileDetails, options = {}) {
  const openai = new OpenAI({ apiKey });
  const model = options.model || 'gpt-4o-mini';

  const systemPrompt = `You are a professional research analyst and document parsing specialist.
Given the extracted text from one or more documents (PDFs or files extracted from ZIP archives), analyze the content thoroughly.
You MUST output your response strictly as valid, raw JSON with no markdown wrapping (no \`\`\`json code blocks).

The JSON format must strictly adhere to:
{
  "overallSummary": "A concise, high-level executive summary of the entire content (2-4 sentences).",
  "readingTimeMinutes": 5,
  "topics": [
    {
      "title": "Precise, descriptive topic name",
      "summary": "Clear, detailed breakdown of what this topic discusses, its significance, and underlying details.",
      "keyTakeaways": [
        "First key actionable point or fact",
        "Second key actionable point or fact",
        "Third key actionable point or fact"
      ],
      "tags": ["Category1", "Category2"]
    }
  ],
  "actionItems": [
    "Recommended next step or critical takeaway 1",
    "Recommended next step or critical takeaway 2"
  ]
}`;

  const promptText = `Documents Analyzed:\n${JSON.stringify(fileDetails, null, 2)}\n\nExtracted Content:\n${truncateTextForPrompt(text)}`;

  const completion = await openai.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: promptText }
    ],
    temperature: 0.2,
    response_format: { type: 'json_object' }
  });

  const rawContent = completion.choices[0].message.content;
  return JSON.parse(rawContent);
}

/**
 * Analyzes text with Google Gemini REST API
 */
async function analyzeWithGemini(apiKey, text, fileDetails) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

  const prompt = `You are a professional research analyst and document parsing specialist.
Analyze the following document contents and output strictly valid JSON matching this schema:
{
  "overallSummary": "High-level summary (2-4 sentences).",
  "readingTimeMinutes": 5,
  "topics": [
    {
      "title": "Topic name",
      "summary": "Detailed topic summary.",
      "keyTakeaways": ["Point 1", "Point 2", "Point 3"],
      "tags": ["Tag1", "Tag2"]
    }
  ],
  "actionItems": ["Action 1", "Action 2"]
}

Documents:
${JSON.stringify(fileDetails)}

Content:
${truncateTextForPrompt(text)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.2
      }
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const textOutput = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!textOutput) throw new Error("Empty response from Gemini API");

  return JSON.parse(textOutput);
}

/**
 * Main analysis dispatcher
 */
async function analyzeContent(rawText, fileDetails, customKey = null, provider = null) {
  const activeProvider = provider || process.env.LLM_PROVIDER || 'openai';
  const openAiKey = customKey || process.env.OPENAI_API_KEY;
  const geminiKey = customKey || process.env.GEMINI_API_KEY;

  if (activeProvider === 'gemini' && geminiKey) {
    try {
      return await analyzeWithGemini(geminiKey, rawText, fileDetails);
    } catch (err) {
      console.warn('Gemini API call failed, using fallback:', err.message);
      const fallback = generateFallbackSummary(rawText, fileDetails);
      fallback.apiError = `Gemini API error: ${err.message}`;
      return fallback;
    }
  }

  if ((activeProvider === 'openai' || !activeProvider) && openAiKey) {
    try {
      return await analyzeWithOpenAI(openAiKey, rawText, fileDetails);
    } catch (err) {
      console.warn('OpenAI API call failed, using fallback:', err.message);
      const fallback = generateFallbackSummary(rawText, fileDetails);
      fallback.apiError = `OpenAI API error: ${err.message}`;
      return fallback;
    }
  }

  // If no keys configured or provider is 'mock', use structured fallback
  return generateFallbackSummary(rawText, fileDetails);
}

module.exports = {
  analyzeContent,
  generateFallbackSummary
};
