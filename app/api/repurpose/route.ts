import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { content, platforms, brandVoice } = await request.json();

    if (!content || !platforms || platforms.length === 0) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ 
        error: 'OpenAI API key not configured. Add OPENAI_API_KEY to .env.local' 
      }, { status: 500 });
    }

    const platformInstructions: Record<string, string> = {
      linkedin: "LinkedIn post: Professional yet conversational. Use storytelling, end with a question. 250-450 characters. Include relevant hashtags at the end.",
      x: "X/Twitter thread: Start with a strong hook. Use numbered thread format (1/, 2/, etc). Keep each tweet under 280 characters. Make it punchy and insightful.",
      instagram: "Instagram caption: Short, visual, emoji-heavy. Strong hook in first line. 150-300 characters. End with a call-to-action and 3-5 hashtags.",
      tiktok: "TikTok caption/script: Short, trendy, hook in first 3 seconds. Conversational and energetic. Under 200 characters.",
      email: "Email newsletter section: Warm, personal tone. Clear value. 400-700 characters. Include a subtle CTA."
    };

    const systemPrompt = `You are an expert content repurposer. Your job is to take one piece of long-form content and turn it into highly optimized posts for different social platforms.

Rules:
- Always preserve the original author's voice and key messages.
- ${brandVoice ? `Match this brand voice exactly: ${brandVoice}` : 'Use a professional yet approachable tone.'}
- Make each post feel native to its platform.
- Never add fake information.
- Output ONLY valid JSON in this exact format:
{
  "posts": [
    {
      "platform": "linkedin",
      "content": "the full post text here",
      "chars": 312
    }
  ]
}`;

    const userPrompt = `Original content:
"""
${content}
"""

Platforms to create: ${platforms.join(', ')}

For each platform, follow these guidelines:
${platforms.map(p => `- ${p}: ${platformInstructions[p] || 'Optimized for the platform'}`).join('\n')}

Return ONLY the JSON object.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini", // Fast and cheap
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.7,
      response_format: { type: "json_object" },
      max_tokens: 2000,
    });

    const result = JSON.parse(completion.choices[0].message.content || '{}');

    // Validate and return
    if (!result.posts || !Array.isArray(result.posts)) {
      throw new Error("Invalid response from AI");
    }

    return NextResponse.json({ posts: result.posts });

  } catch (error: any) {
    console.error('Repurpose API Error:', error);
    return NextResponse.json({ 
      error: error.message || 'Failed to generate content' 
    }, { status: 500 });
  }
}
